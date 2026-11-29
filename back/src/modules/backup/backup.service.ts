import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';

const KEYS = {
  enabled: 'backup.enabled',
  dir: 'backup.dir',
  frequency: 'backup.frequency',
  retention: 'backup.retention',
  lastAt: 'backup.lastAt',
  lastFile: 'backup.lastFile',
  lastError: 'backup.lastError',
} as const;

const DAY_MS = 86_400_000;

export type BackupFrequency = 'daily' | 'weekly';

export interface BackupSettings {
  enabled: boolean;
  dir: string;
  frequency: BackupFrequency;
  retention: number;
  lastAt: string | null;
  lastFile: string | null;
  lastError: string | null;
}

export interface BackupStatus extends BackupSettings {
  dbFile: string;
  due: boolean;
  nextDueAt: string | null;
}

export interface BackupFile {
  name: string;
  path: string;
  size: number;
  modifiedAt: string;
}

export interface BackupResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  file?: string;
  size?: number;
  at?: string;
  pruned?: string[];
}

/** Nome determinístico: compendium-YYYYMMDD-HHmmss.db (único por segundo). */
export function backupFileName(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `compendium-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}${pad(date.getSeconds())}.db`;
}

/** Mantém os N backups mais recentes e devolve os excedentes (mais antigos). */
export function expiredBackups<T extends { mtimeMs: number }>(files: T[], retention: number): T[] {
  const keep = Math.max(1, Math.round(retention));
  return [...files].sort((a, b) => b.mtimeMs - a.mtimeMs).slice(keep);
}

/**
 * Backup do SQLite local para um diretório escolhido pelo usuário.
 *
 * O snapshot usa `VACUUM INTO`, que gera um arquivo consistente mesmo com o
 * banco aberto (sem depender de parar a API). Um cron horário verifica se o
 * intervalo configurado (diário/semanal) já venceu e roda o backup.
 */
@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);

  constructor(private readonly prisma: PrismaService) {}

  async status(): Promise<BackupStatus> {
    const settings = await this.getSettings();
    return {
      ...settings,
      dbFile: this.dbFile(),
      due: this.isDue(settings),
      nextDueAt: this.nextDueAt(settings),
    };
  }

  async getSettings(): Promise<BackupSettings> {
    const rows = await this.prisma.appSetting.findMany();
    const map = new Map(rows.map((row) => [row.key, row.value]));
    const retention = Number(map.get(KEYS.retention) ?? 7);
    return {
      enabled: (map.get(KEYS.enabled) ?? 'true') === 'true',
      dir: map.get(KEYS.dir) || this.defaultDir(),
      frequency: map.get(KEYS.frequency) === 'weekly' ? 'weekly' : 'daily',
      retention: Number.isFinite(retention) ? Math.min(365, Math.max(1, Math.round(retention))) : 7,
      lastAt: map.get(KEYS.lastAt) || null,
      lastFile: map.get(KEYS.lastFile) || null,
      lastError: map.get(KEYS.lastError) || null,
    };
  }

  async updateSettings(input: {
    enabled?: boolean;
    dir?: string;
    frequency?: BackupFrequency;
    retention?: number;
  }): Promise<BackupStatus> {
    const current = await this.getSettings();
    const dir = input.dir !== undefined ? this.normalizeDir(input.dir) : current.dir;
    const next = {
      enabled: input.enabled ?? current.enabled,
      dir,
      frequency: input.frequency ?? current.frequency,
      retention: Math.min(365, Math.max(1, Math.round(input.retention ?? current.retention))),
    };
    await Promise.all([
      this.set(KEYS.enabled, String(next.enabled)),
      this.set(KEYS.dir, next.dir),
      this.set(KEYS.frequency, next.frequency),
      this.set(KEYS.retention, String(next.retention)),
    ]);
    return this.status();
  }

  async listFiles(): Promise<BackupFile[]> {
    const settings = await this.getSettings();
    const dir = this.expandDir(settings.dir);
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
      .filter((name) => /^compendium-\d{8}-\d{6}(-\d+)?\.db$/.test(name))
      .map((name) => {
        const path = join(dir, name);
        const stat = statSync(path);
        return { name, path, size: stat.size, modifiedAt: stat.mtime.toISOString() };
      })
      .sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
  }

  async runBackup(trigger: 'manual' | 'cron' = 'manual'): Promise<BackupResult> {
    const settings = await this.getSettings();
    if (trigger === 'cron' && !settings.enabled) {
      return { ok: false, skipped: true, reason: 'backup desativado' };
    }

    const dir = this.normalizeDir(settings.dir);
    const target = this.uniquePath(dir, new Date());
    try {
      const sqlPath = target.replace(/'/g, "''");
      await this.prisma.$executeRawUnsafe(`VACUUM INTO '${sqlPath}'`);
    } catch (error) {
      const message = (error as Error).message;
      this.logger.warn(`VACUUM INTO falhou (${message}); usando cópia direta do arquivo.`);
      copyFileSync(this.dbFile(), target);
    }

    const pruned = this.prune(dir, settings.retention);
    const at = new Date().toISOString();
    await this.set(KEYS.lastAt, at);
    await this.set(KEYS.lastFile, target);
    await this.set(KEYS.lastError, '');
    const stat = statSync(target);
    this.logger.log(`Backup (${trigger}): ${target} (${stat.size} bytes)`);
    return { ok: true, file: target, size: stat.size, at, pruned };
  }

  /** Chamado pelo scheduler de hora em hora: roda se o intervalo venceu. */
  async runIfDue(): Promise<void> {
    if (process.env.ENABLE_CRON === 'false') return;
    try {
      const settings = await this.getSettings();
      if (!settings.enabled || !this.isDue(settings)) return;
      await this.runBackup('cron');
    } catch (error) {
      const message = (error as Error).message;
      this.logger.warn(`Backup agendado falhou: ${message}`);
      await this.set(KEYS.lastError, message).catch(() => undefined);
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  private async set(key: string, value: string): Promise<void> {
    await this.prisma.appSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  private isDue(settings: BackupSettings): boolean {
    if (!settings.enabled) return false;
    if (!settings.lastAt) return true;
    const last = Date.parse(settings.lastAt);
    return !Number.isFinite(last) || Date.now() - last >= this.intervalMs(settings.frequency);
  }

  private nextDueAt(settings: BackupSettings): string | null {
    if (!settings.enabled) return null;
    if (!settings.lastAt) return new Date().toISOString();
    const last = Date.parse(settings.lastAt);
    if (!Number.isFinite(last)) return new Date().toISOString();
    return new Date(last + this.intervalMs(settings.frequency)).toISOString();
  }

  private intervalMs(frequency: BackupFrequency): number {
    return frequency === 'weekly' ? 7 * DAY_MS : DAY_MS;
  }

  private repoRoot(): string {
    return resolve(__dirname, '..', '..', '..', '..');
  }

  private defaultDir(): string {
    const env = (process.env.BACKUP_DIR || '').trim();
    if (env) return this.expandDir(env);
    return join(this.repoRoot(), 'backups');
  }

  private expandDir(input: string): string {
    const value = String(input || '').trim();
    if (!value) throw new BadRequestException('Informe o diretório de backup.');
    let expanded = value;
    if (expanded === '~') expanded = homedir();
    else if (expanded.startsWith('~/')) expanded = join(homedir(), expanded.slice(2));
    return isAbsolute(expanded) ? expanded : resolve(this.repoRoot(), expanded);
  }

  private normalizeDir(input: string): string {
    const dir = this.expandDir(input);
    try {
      mkdirSync(dir, { recursive: true });
    } catch (error) {
      throw new BadRequestException(
        `Não foi possível criar o diretório de backup: ${(error as Error).message}`,
      );
    }
    return dir;
  }

  private dbFile(): string {
    const url = process.env.DATABASE_URL || 'file:./dev.db';
    const raw = url.startsWith('file:') ? url.slice(5) : url;
    if (isAbsolute(raw)) return raw;
    // No runtime, o schema fica em back/prisma; o caminho do .env é relativo a ele.
    return resolve(__dirname, '..', '..', '..', 'prisma', raw);
  }

  private uniquePath(dir: string, date: Date): string {
    const base = backupFileName(date);
    let candidate = join(dir, base);
    let suffix = 1;
    while (existsSync(candidate)) {
      candidate = join(dir, base.replace(/\.db$/, `-${suffix}.db`));
      suffix += 1;
    }
    return candidate;
  }

  private prune(dir: string, retention: number): string[] {
    const files = readdirSync(dir)
      .filter((name) => /^compendium-.*\.db$/.test(name))
      .map((name) => {
        const path = join(dir, name);
        return { name, path, mtimeMs: statSync(path).mtimeMs };
      });
    const expired = expiredBackups(files, retention);
    for (const file of expired) {
      try {
        unlinkSync(file.path);
      } catch {
        // sem permissão/arquivo já removido: segue
      }
    }
    return expired.map((file) => file.path);
  }
}
