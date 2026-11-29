/**
 * Migra o currículo autoral do módulo `teach` (array TypeScript) para o
 * acervo em Markdown (`content/investimentos/<trilha>/<aula>.md`).
 *
 * Rode uma vez (ou sempre que o conteúdo de origem mudar):
 *   cd back && npx ts-node prisma/migrate-teach-content.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { LESSONS, TRACK_META, trackOf } from '../src/modules/teach/lessons.content';

const CONTENT_DIR = resolve(__dirname, '../../content/investimentos');

const TRACK_EMOJI: Record<string, string> = {
  fundamentos: '🧭',
  'renda-fixa': '🏦',
  acoes: '📊',
  fundos: '🏢',
  tecnica: '🕯️',
  macro: '🌍',
  risco: '🛡️',
  psicologia: '🧠',
  cripto: '₿',
  internacional: '🌎',
  'day-trade': '⚡',
};

function scalar(value: unknown): string {
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(String(value ?? ''));
}

function list(key: string, values: string[]): string {
  if (!values?.length) return `${key}: []`;
  return `${key}:\n${values.map((v) => `  - ${JSON.stringify(v)}`).join('\n')}`;
}

function frontmatter(lesson: (typeof LESSONS)[number], track: string, order: number): string {
  const lines = [
    '---',
    `id: ${scalar(lesson.id)}`,
    `category: "investimentos"`,
    `course: ${scalar(track)}`,
    `emoji: ${scalar(lesson.emoji || TRACK_EMOJI[track] || '📘')}`,
    `title: ${scalar(lesson.title)}`,
    `summary: ${scalar(lesson.summary)}`,
    `level: ${scalar(lesson.level || 'intermediário')}`,
    `minutes: ${Number(lesson.minutes) || 10}`,
    `order: ${order}`,
    `symbol: ${scalar(lesson.symbol || '')}`,
    list('objectives', lesson.objectives || []),
    list('takeaways', lesson.takeaways || []),
    list('sources', lesson.sources || ['conteúdo autoral do app']),
    `exercise: ${JSON.stringify(lesson.exercise)}`,
    '---',
  ];
  return lines.join('\n');
}

function body(lesson: (typeof LESSONS)[number]): string {
  const sections = (lesson.sections || [])
    .map((section) => `## ${section.title}\n\n${section.text.trim()}`)
    .join('\n\n');
  return `${sections}\n`;
}

function main() {
  let written = 0;
  LESSONS.forEach((lesson, index) => {
    const track = trackOf(lesson);
    const meta = TRACK_META[track];
    if (!meta) {
      console.warn(`Trilha sem metadados: ${track} (aula ${lesson.id})`);
      return;
    }
    const dir = resolve(CONTENT_DIR, track);
    mkdirSync(dir, { recursive: true });
    const file = resolve(dir, `${lesson.id}.md`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${frontmatter(lesson, track, index + 1)}\n${body(lesson)}`, 'utf8');
    written += 1;
  });
  console.log(`Conteúdo migrado: ${written} aulas em ${CONTENT_DIR}`);
}

main();
