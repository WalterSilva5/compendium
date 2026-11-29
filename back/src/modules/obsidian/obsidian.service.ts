import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  accessSync,
  constants,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateObsidianDto } from './dto/update-obsidian.dto';

const KEYS = {
  vault: 'obsidian.vault',
  subdir: 'obsidian.subdir',
  lastSync: 'obsidian.lastSync',
  lastError: 'obsidian.lastError',
} as const;

export interface ObsidianSettings {
  vault: string;
  subdir: string;
  lastSync: string | null;
  lastError: string | null;
  configured: boolean;
}

export interface ObsidianStatus extends ObsidianSettings {
  notes: number;
  dir: string | null;
}

/**
 * Vínculo com o vault do Obsidian: exporta as notas do Compendium como
 * Markdown na subpasta configurada. O vault precisa existir e ser gravável;
 * arquivos sem o marcador `compendium: true` nunca são sobrescritos.
 */
@Injectable()
export class ObsidianService {
  private readonly logger = new Logger(ObsidianService.name);

  constructor(private readonly prisma: PrismaService) {}

  async status(tenantId: string): Promise<ObsidianStatus> {
    const settings = await this.getSettings();
    const notes = await this.prisma.document.count({ where: { tenantId } });
    return {
      ...settings,
      notes,
      dir: settings.vault ? join(settings.vault, settings.subdir) : null,
    };
  }

  async getSettings(): Promise<ObsidianSettings> {
    const rows = await this.prisma.appSetting.findMany();
    const map = new Map(rows.map((row) => [row.key, row.value]));
    const vault = map.get(KEYS.vault) || '';
    return {
      vault,
      subdir: map.get(KEYS.subdir) || 'Compendium',
      lastSync: map.get(KEYS.lastSync) || null,
      lastError: map.get(KEYS.lastError) || null,
      configured: Boolean(vault),
    };
  }

  async updateSettings(tenantId: string, dto: UpdateObsidianDto): Promise<ObsidianStatus> {
    const current = await this.getSettings();
    const vault = dto.vault !== undefined ? this.normalizeVault(dto.vault) : current.vault;
    const subdir =
      dto.subdir !== undefined ? this.normalizeSubdir(dto.subdir) : current.subdir;
    await this.set(KEYS.vault, vault);
    await this.set(KEYS.subdir, subdir);
    return this.status(tenantId);
  }

  async sync(tenantId: string) {
    const settings = await this.getSettings();
    if (!settings.vault) {
      throw new BadRequestException('Configure o vault do Obsidian antes de sincronizar.');
    }
    const dir = join(settings.vault, settings.subdir);
    mkdirSync(dir, { recursive: true });

    const documents = await this.prisma.document.findMany({
      where: { tenantId },
      orderBy: { updatedAt: 'desc' },
    });

    let written = 0;
    let skipped = 0;
    for (const document of documents) {
      const file = join(dir, `${this.slug(document.title)}-${document.id.slice(-6)}.md`);
      if (existsSync(file)) {
        const existing = readFileSync(file, 'utf8');
        if (!/^compendium:\s*true\s*$/m.test(existing)) {
          skipped += 1;
          continue;
        }
      }
      const frontmatter = [
        '---',
        `title: ${JSON.stringify(document.title)}`,
        'compendium: true',
        `id: ${JSON.stringify(document.id)}`,
        `tags: ${JSON.stringify(document.tags || '')}`,
        `updatedAt: ${JSON.stringify(document.updatedAt.toISOString())}`,
        '---',
        '',
        document.body,
        '',
      ].join('\n');
      writeFileSync(file, frontmatter, 'utf8');
      written += 1;
    }

    const at = new Date().toISOString();
    await this.set(KEYS.lastSync, at);
    await this.set(KEYS.lastError, '');
    this.logger.log(`Obsidian: ${written} nota(s) exportada(s), ${skipped} preservada(s) em ${dir}`);
    return { ok: true, written, skipped, dir, lastSync: at };
  }

  private async set(key: string, value: string): Promise<void> {
    await this.prisma.appSetting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }

  private normalizeVault(input: string): string {
    let value = String(input || '').trim();
    if (value === '~') value = homedir();
    else if (value.startsWith('~/')) value = join(homedir(), value.slice(2));
    if (!value) throw new BadRequestException('Informe o caminho do vault.');
    const vault = isAbsolute(value) ? value : resolve(value);
    if (!existsSync(vault) || !statSync(vault).isDirectory()) {
      throw new BadRequestException(`Vault não encontrado: ${vault}`);
    }
    try {
      accessSync(vault, constants.W_OK);
    } catch {
      throw new BadRequestException(`Sem permissão de escrita no vault: ${vault}`);
    }
    return vault;
  }

  private normalizeSubdir(input: string): string {
    const parts = String(input || '')
      .replaceAll('\\', '/')
      .split('/')
      .map((part) => part.trim())
      .filter((part) => part && part !== '.' && part !== '..');
    return parts.join('/') || 'Compendium';
  }

  private slug(value: string): string {
    const slug = String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
    return slug || 'nota';
  }
}
