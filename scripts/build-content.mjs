#!/usr/bin/env node
/**
 * Compendium — gera o índice do acervo a partir de `content/`.
 *
 * Lê `content/catalog.json` (taxonomia: categorias → cursos) e todos os
 * `content/**\/*.md` (uma aula por arquivo, com frontmatter), valida e grava
 * `content/index.json` — o arquivo que a API carrega em memória e o site usa
 * como fonte de busca offline.
 *
 * Uso:
 *   node scripts/build-content.mjs           # gera content/index.json
 *   node scripts/build-content.mjs --check   # valida sem gravar (CI/instalação)
 *   node scripts/build-content.mjs --stats   # mostra um resumo do acervo
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = join(ROOT, 'content');
const CATALOG_FILE = join(CONTENT_DIR, 'catalog.json');
const INDEX_FILE = join(CONTENT_DIR, 'index.json');

const args = new Set(process.argv.slice(2));
const CHECK_ONLY = args.has('--check');
const STATS_ONLY = args.has('--stats');

const problems = [];
const fail = (msg) => problems.push(msg);

function parseScalar(raw) {
  const value = String(raw ?? '').trim();
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value.startsWith('"') || value.startsWith('[') || value.startsWith('{')) {
    try {
      return JSON.parse(value);
    } catch {
      // segue como string
    }
  }
  return value;
}

/** Frontmatter mínimo (subset de YAML usado pelo acervo). */
function parseFrontmatter(raw, file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/u.exec(raw);
  if (!match) {
    fail(`${file}: frontmatter ausente (o arquivo deve começar com ---)`);
    return { data: {}, body: raw };
  }
  const data = {};
  let currentKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/u.exec(line);
    if (item && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(parseScalar(item[1]));
      continue;
    }
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/u.exec(line);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    currentKey = key;
    data[key] = rawValue.trim() === '' ? [] : parseScalar(rawValue);
  }
  return { data, body: match[2] };
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const lower = entry.toLowerCase();
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith('.md') && !['readme.md', 'tree.md'].includes(lower)) out.push(full);
  }
  return out;
}

function plainText(markdown) {
  return String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_>~#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function asStringArray(value) {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (value == null || value === '') return [];
  return [String(value)];
}

function loadLessons() {
  const files = walk(CONTENT_DIR).sort();
  const lessons = new Map();
  for (const file of files) {
    const rel = relative(ROOT, file);
    const raw = readFileSync(file, 'utf8');
    const { data, body } = parseFrontmatter(raw, rel);
    const id = String(data.id || '').trim();
    const category = String(data.category || '').trim();
    const course = String(data.course || '').trim();
    const title = String(data.title || '').trim();

    if (!id) fail(`${rel}: campo "id" obrigatório`);
    if (!category) fail(`${rel}: campo "category" obrigatório`);
    if (!course) fail(`${rel}: campo "course" obrigatório`);
    if (!title) fail(`${rel}: campo "title" obrigatório`);
    if (!body.trim()) fail(`${rel}: corpo vazio`);
    if (lessons.has(id)) fail(`${rel}: id duplicado "${id}" (já existe em ${lessons.get(id).file})`);

    const exercise = data.exercise && typeof data.exercise === 'object' ? data.exercise : null;
    if (exercise && !exercise.question) fail(`${rel}: exercise.question obrigatório`);

    lessons.set(id, {
      id,
      category,
      course,
      emoji: String(data.emoji || '📘'),
      title,
      summary: String(data.summary || ''),
      level: String(data.level || 'iniciante'),
      minutes: Number(data.minutes) || 10,
      order: Number(data.order) || 999,
      symbol: String(data.symbol || ''),
      objectives: asStringArray(data.objectives),
      takeaways: asStringArray(data.takeaways),
      sources: asStringArray(data.sources),
      exercise,
      body: body.trim(),
      text: plainText(`${title} ${data.summary || ''} ${body}`),
      file: rel,
    });
  }
  return lessons;
}

function main() {
  if (!statSync(CONTENT_DIR, { throwIfNoEntry: false })) {
    console.error('Pasta content/ não encontrada.');
    process.exit(1);
  }
  const catalog = JSON.parse(readFileSync(CATALOG_FILE, 'utf8'));
  const lessons = loadLessons();

  const used = new Set();
  const categories = (catalog.categories || [])
    .map((category) => {
      const courses = (category.courses || [])
        .map((course) => {
          const own = [...lessons.values()]
            .filter((l) => l.category === category.id && l.course === course.id)
            .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
          own.forEach((l) => used.add(l.id));
          if (!own.length) fail(`curso sem aulas: ${category.id}/${course.id}`);
          return {
            id: course.id,
            label: course.label,
            emoji: course.emoji || '📚',
            tagline: course.tagline || '',
            description: course.description || '',
            goals: course.goals || [],
            order: Number(course.order) || 999,
            total: own.length,
            minutesTotal: own.reduce((acc, l) => acc + l.minutes, 0),
            lessonIds: own.map((l) => l.id),
          };
        })
        .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));

      if (!courses.length) fail(`categoria sem cursos: ${category.id}`);
      return {
        id: category.id,
        label: category.label,
        emoji: category.emoji || '📚',
        description: category.description || '',
        order: Number(category.order) || 999,
        total: courses.reduce((acc, c) => acc + c.total, 0),
        minutesTotal: courses.reduce((acc, c) => acc + c.minutesTotal, 0),
        courses,
      };
    })
    .sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));

  for (const lesson of lessons.values()) {
    if (!used.has(lesson.id)) fail(`${lesson.file}: aula não pertence a nenhum curso do catalog.json`);
  }

  const totalLessons = [...lessons.values()].length;
  const totalMinutes = [...lessons.values()].reduce((acc, l) => acc + l.minutes, 0);

  if (STATS_ONLY || CHECK_ONLY) {
    console.log(
      `Acervo: ${categories.length} categorias · ${categories.reduce((a, c) => a + c.courses.length, 0)} cursos · ${totalLessons} aulas · ~${totalMinutes} min`,
    );
  }
  if (problems.length) {
    console.error(`\n${problems.length} problema(s):`);
    for (const problem of problems) console.error(`  ✗ ${problem}`);
    process.exit(1);
  }
  if (CHECK_ONLY) {
    console.log('Conteúdo válido.');
    return;
  }

  const index = {
    version: 1,
    generatedAt: new Date().toISOString(),
    totals: { categories: categories.length, courses: categories.reduce((a, c) => a + c.courses.length, 0), lessons: totalLessons, minutes: totalMinutes },
    categories,
    lessons: Object.fromEntries([...lessons.entries()].sort(([a], [b]) => a.localeCompare(b))),
  };
  writeFileSync(INDEX_FILE, `${JSON.stringify(index, null, 2)}\n`, 'utf8');
  console.log(
    `content/index.json gerado: ${categories.length} categorias · ${index.totals.courses} cursos · ${totalLessons} aulas · ~${totalMinutes} min`,
  );
}

main();
