#!/usr/bin/env node
/**
 * Compendium — gera a árvore legível do acervo (`content/TREE.md`).
 *
 * Lê `content/index.json` (gerado por build-content.mjs) e escreve uma árvore
 * Markdown com categoria → curso → aula, contagens e links relativos.
 *
 * Uso: node scripts/build-tree.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const INDEX = join(ROOT, 'content', 'index.json');
const OUT = join(ROOT, 'content', 'TREE.md');

const index = JSON.parse(readFileSync(INDEX, 'utf8'));
const lessons = index.lessons || {};

const lines = [
  '# Árvore de conteúdos',
  '',
  `> ${index.totals.categories} categorias · ${index.totals.courses} cursos · ${index.totals.lessons} aulas · ~${index.totals.minutes} min`,
  '',
  'Gerado por `node scripts/build-tree.mjs` a partir de `content/index.json`. Não editar à mão.',
  '',
];

const pad = (n) => String(n).padStart(2, '0');

for (const category of index.categories) {
  lines.push(`## ${category.emoji} ${category.label} (${category.total} aulas · ~${category.minutesTotal} min)`);
  if (category.description) lines.push('', `_${category.description}_`);
  lines.push('');
  for (const course of category.courses) {
    lines.push(`- **${course.emoji} ${course.label}** — ${course.total} aulas · ~${course.minutesTotal} min`);
    for (const id of course.lessonIds) {
      const lesson = lessons[id];
      if (!lesson) continue;
      const link = relative(dirname(OUT), join(ROOT, lesson.file)).replaceAll('\\', '/');
      lines.push(
        `  - [${pad(lesson.order)}] [${lesson.title}](${link}) · ${lesson.level} · ${lesson.minutes} min`,
      );
    }
  }
  lines.push('');
}

writeFileSync(OUT, `${lines.join('\n').trimEnd()}\n`, 'utf8');
console.log(
  `content/TREE.md gerado: ${index.totals.categories} categorias · ${index.totals.courses} cursos · ${index.totals.lessons} aulas`,
);
