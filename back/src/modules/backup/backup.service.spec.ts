import { mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { BackupService, backupFileName, expiredBackups } from './backup.service';

function prismaMock() {
  const rows: Record<string, string> = {};
  const execute = jest.fn(async (sql: string) => {
    const match = /VACUUM INTO '(.+)'/.exec(sql);
    if (match) writeFileSync(match[1], 'snapshot');
    return 1;
  });
  const prisma = {
    appSetting: {
      findMany: jest.fn(async () =>
        Object.entries(rows).map(([key, value]) => ({ key, value, updatedAt: new Date() })),
      ),
      upsert: jest.fn(async ({ where, create, update }: any) => {
        rows[where.key] = update?.value ?? create.value;
        return { key: where.key, value: rows[where.key], updatedAt: new Date() };
      }),
    },
    $executeRawUnsafe: execute,
  } as unknown as PrismaService;
  return { prisma, rows, execute };
}

describe('backup do acervo/tracking', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'compendium-backup-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('gera nome determinístico por segundo', () => {
    const date = new Date(2026, 0, 2, 3, 4, 5);
    expect(backupFileName(date)).toBe('compendium-20260102-030405.db');
  });

  it('mantém os N backups mais recentes', () => {
    const files = [
      { name: 'a', mtimeMs: 1 },
      { name: 'b', mtimeMs: 3 },
      { name: 'c', mtimeMs: 2 },
    ];
    expect(expiredBackups(files, 2).map((f) => f.name)).toEqual(['a']);
    expect(expiredBackups(files, 1).map((f) => f.name)).toEqual(['c', 'a']);
  });

  it('tem padrões seguros e status "due" sem backup anterior', async () => {
    const { prisma } = prismaMock();
    const service = new BackupService(prisma);
    const status = await service.status();
    expect(status.enabled).toBe(true);
    expect(status.dir.endsWith('backups')).toBe(true);
    expect(status.frequency).toBe('daily');
    expect(status.retention).toBe(7);
    expect(status.due).toBe(true);
  });

  it('respeita o intervalo diário configurado', async () => {
    const { prisma, rows } = prismaMock();
    rows['backup.enabled'] = 'true';
    rows['backup.frequency'] = 'daily';
    rows['backup.lastAt'] = new Date(Date.now() - 2 * 86_400_000).toISOString();
    const service = new BackupService(prisma);
    expect((await service.status()).due).toBe(true);

    rows['backup.lastAt'] = new Date().toISOString();
    const fresh = await service.status();
    expect(fresh.due).toBe(false);
    expect(fresh.nextDueAt).toBeTruthy();
  });

  it('executa o backup, grava a configuração e aplica retenção', async () => {
    const { prisma, rows, execute } = prismaMock();
    rows['backup.dir'] = dir;
    rows['backup.retention'] = '2';
    rows['backup.enabled'] = 'true';

    // 3 backups antigos: com retenção 2, o mais antigo deve sair.
    for (let i = 1; i <= 3; i += 1) {
      const file = join(dir, `compendium-2025010${i}-000000.db`);
      writeFileSync(file, 'old');
      const when = new Date(2025, 0, i).getTime() / 1000;
      utimesSync(file, when, when);
    }

    const service = new BackupService(prisma);
    const result = await service.runBackup('manual');
    expect(result.ok).toBe(true);
    expect(result.file).toBeTruthy();
    expect(result.pruned?.length).toBe(2);
    expect(execute).toHaveBeenCalledWith(expect.stringContaining("VACUUM INTO '"));
    expect(rows['backup.lastAt']).toBeTruthy();
    expect(rows['backup.lastFile']).toBe(result.file);
  });
});
