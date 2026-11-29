import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { ObsidianService } from './obsidian.service';

function prismaMock(documents: Array<Record<string, unknown>>) {
  const settings = new Map<string, string>();
  return {
    prisma: {
      appSetting: {
        findMany: jest.fn(async () =>
          [...settings.entries()].map(([key, value]) => ({ key, value, updatedAt: new Date() })),
        ),
        upsert: jest.fn(async ({ where, create, update }: any) => {
          settings.set(where.key, update?.value ?? create.value);
          return { key: where.key, value: settings.get(where.key) };
        }),
      },
      document: {
        findMany: jest.fn(async () => documents),
        count: jest.fn(async () => documents.length),
      },
    } as unknown as PrismaService,
    settings,
  };
}

describe('Obsidian: exportação de notas', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'compendium-obsidian-'));
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it('salva o vault, exporta Markdown com frontmatter e preserva nota do usuário', async () => {
    const document = {
      id: 'cmx123456',
      title: 'Nota de teste',
      body: '# Oi\n\n```mermaid\nflowchart TD\n  A --> B\n```',
      tags: 'revisão, aula:py-intro',
      updatedAt: new Date('2026-01-02T03:04:05Z'),
    };
    const { prisma } = prismaMock([document]);
    const service = new ObsidianService(prisma);

    const status = await service.updateSettings('tenant-1', {
      vault: dir,
      subdir: 'Compendium',
    });
    expect(status.configured).toBe(true);
    expect(status.dir).toBe(join(dir, 'Compendium'));

    const result = await service.sync('tenant-1');
    expect(result.written).toBe(1);
    expect(result.skipped).toBe(0);

    const files = readdirSync(join(dir, 'Compendium'));
    expect(files).toHaveLength(1);
    const content = readFileSync(join(dir, 'Compendium', files[0]), 'utf8');
    expect(content).toContain('compendium: true');
    expect(content).toContain('title: "Nota de teste"');
    expect(content).toContain('aula:py-intro');
    expect(content).toContain('```mermaid');
  });

  it('não sobrescreve arquivo sem o marcador compendium', async () => {
    const document = {
      id: 'cmx123456',
      title: 'Nota de teste',
      body: '# Oi',
      tags: '',
      updatedAt: new Date(),
    };
    const { prisma } = prismaMock([document]);
    const service = new ObsidianService(prisma);
    await service.updateSettings('tenant-1', { vault: dir, subdir: 'Compendium' });
    const folder = join(dir, 'Compendium');
    mkdirSync(folder, { recursive: true });
    const target = join(folder, 'nota-de-teste-123456.md');
    writeFileSync(target, '# Arquivo do usuário, sem marcador\n', 'utf8');

    const result = await service.sync('tenant-1');
    expect(result.written).toBe(0);
    expect(result.skipped).toBe(1);
    expect(readFileSync(target, 'utf8')).toContain('Arquivo do usuário');
  });

  it('rejeita vault inexistente', async () => {
    const { prisma } = prismaMock([]);
    const service = new ObsidianService(prisma);
    await expect(
      service.updateSettings('tenant-1', { vault: join(dir, 'nao-existe'), subdir: 'Compendium' }),
    ).rejects.toThrow('Vault não encontrado');
  });
});
