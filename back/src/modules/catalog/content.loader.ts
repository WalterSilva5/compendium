import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CategoryEntry, ContentIndex, CourseEntry, LessonEntry } from './content.types';

/**
 * Carrega o acervo (`content/index.json`) em memória no boot.
 *
 * O conteúdo vive em arquivos Markdown versionados no repositório: clonar o
 * projeto entrega o acervo inteiro, sem banco de conteúdo nem rede. O índice é
 * gerado por `scripts/build-content.mjs` a partir de `content/catalog.json`
 * (taxonomia) e de cada `content/**\/*.md` (aula).
 */
@Injectable()
export class ContentLoader implements OnModuleInit {
  private readonly logger = new Logger(ContentLoader.name);
  private categories: CategoryEntry[] = [];
  private lessons = new Map<string, LessonEntry>();
  private courses = new Map<string, CourseEntry>();
  private loadedAt: string | null = null;

  onModuleInit(): void {
    this.load();
  }

  load(): void {
    const file = this.resolveIndexFile();
    const index = JSON.parse(readFileSync(file, 'utf8')) as ContentIndex;
    const lessons = new Map(Object.entries(index.lessons || {}));

    this.categories = index.categories
      .map((category) => ({
        id: category.id,
        label: category.label,
        emoji: category.emoji,
        description: category.description,
        order: category.order,
        total: category.total,
        minutesTotal: category.minutesTotal,
        courses: category.courses.map((course) => {
          const entry: CourseEntry = {
            id: course.id,
            label: course.label,
            emoji: course.emoji,
            tagline: course.tagline,
            description: course.description,
            goals: course.goals || [],
            order: course.order,
            total: course.total,
            minutesTotal: course.minutesTotal,
            lessons: course.lessonIds
              .map((id) => lessons.get(id))
              .filter((lesson): lesson is LessonEntry => Boolean(lesson)),
          };
          this.courses.set(this.courseKey(category.id, course.id), entry);
          return entry;
        }),
      }))
      .sort((a, b) => a.order - b.order);

    this.lessons = lessons;
    this.loadedAt = index.generatedAt;
    this.logger.log(
      `Acervo carregado: ${this.categories.length} categorias, ${this.courses.size} cursos, ${this.lessons.size} aulas (${file})`,
    );
  }

  private courseKey(categoryId: string, courseId: string): string {
    return `${categoryId}/${courseId}`;
  }

  private resolveIndexFile(): string {
    const candidates = [
      process.env.CONTENT_DIR ? resolve(process.env.CONTENT_DIR, 'index.json') : '',
      resolve(process.cwd(), '..', 'content', 'index.json'),
      resolve(process.cwd(), 'content', 'index.json'),
      resolve(__dirname, '..', '..', '..', '..', 'content', 'index.json'),
    ].filter(Boolean);
    const found = candidates.find((candidate) => existsSync(candidate));
    if (!found) {
      throw new Error(
        `content/index.json não encontrado. Rode "node scripts/build-content.mjs". Tentativas: ${candidates.join(', ')}`,
      );
    }
    return found;
  }

  get loadedAtValue(): string | null {
    return this.loadedAt;
  }

  allCategories(): CategoryEntry[] {
    return this.categories;
  }

  getCategory(id: string): CategoryEntry | null {
    return this.categories.find((category) => category.id === id) || null;
  }

  getCourse(categoryId: string, courseId: string): CourseEntry | null {
    return this.courses.get(this.courseKey(categoryId, courseId)) || null;
  }

  courseOf(lesson: LessonEntry): CourseEntry | null {
    return this.getCourse(lesson.category, lesson.course);
  }

  getLesson(id: string): LessonEntry | null {
    return this.lessons.get(id) || null;
  }

  allLessons(): LessonEntry[] {
    return [...this.lessons.values()];
  }

  allCourses(): CourseEntry[] {
    return [...this.courses.values()];
  }
}
