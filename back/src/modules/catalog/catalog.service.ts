import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ContentLoader } from './content.loader';
import { CategoryEntry, CourseEntry, LessonEntry } from './content.types';
import { CreateGoalDto, UpdateGoalDto } from './dto/goal.dto';

interface ProgressRow {
  lessonId: string;
  attempts: number;
  correct: boolean;
  completedAt: Date | null;
}

export interface CourseStats {
  total: number;
  completed: number;
  percent: number;
  minutesTotal: number;
  minutesDone: number;
}

export interface GoalView {
  id: string;
  title: string;
  kind: string;
  target: number;
  courseId: string | null;
  scopeLabel: string;
  deadline: Date | null;
  current: number;
  percent: number;
  done: boolean;
  overdue: boolean;
  daysLeft: number | null;
  createdAt: Date;
}

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeText(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Regras do catálogo: taxonomia, busca, leitura, progresso, métricas e metas.
 * O conteúdo vem do acervo em memória (ContentLoader); o estado do aluno vem
 * do SQLite (LessonProgress/LearningGoal), sempre escopado por tenant.
 */
@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly loader: ContentLoader,
  ) {}

  // ── Leitura e catálogo ────────────────────────────────────────────────────

  async home(tenantId: string) {
    const progress = await this.progressMap(tenantId);
    const categories = this.loader.allCategories().map((category) => this.categoryView(category, progress));
    return {
      totals: this.totalsView(progress),
      streak: this.streak(progress),
      continue: this.nextLesson(progress),
      categories,
    };
  }

  async categories(tenantId: string) {
    const progress = await this.progressMap(tenantId);
    return {
      totals: this.totalsView(progress),
      categories: this.loader.allCategories().map((category) => this.categoryView(category, progress)),
    };
  }

  /** Árvore completa (categoria → curso → aula) com progresso por aula. */
  async tree(tenantId: string) {
    const progress = await this.progressMap(tenantId);
    return {
      totals: this.totalsView(progress),
      categories: this.loader.allCategories().map((category) => ({
        id: category.id,
        label: category.label,
        emoji: category.emoji,
        description: category.description,
        order: category.order,
        ...this.categoryStats(category, progress),
        courses: category.courses.map((course) => ({
          id: course.id,
          label: course.label,
          emoji: course.emoji,
          tagline: course.tagline,
          order: course.order,
          ...this.courseStats(course, progress),
          lessons: course.lessons.map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            emoji: lesson.emoji,
            level: lesson.level,
            minutes: lesson.minutes,
            order: lesson.order,
            completed: Boolean(progress.get(lesson.id)?.completedAt),
          })),
        })),
      })),
    };
  }

  async course(tenantId: string, categoryId: string, courseId: string) {
    const category = this.loader.getCategory(categoryId);
    if (!category) throw new NotFoundException('Categoria não encontrada.');
    const course = this.loader.getCourse(categoryId, courseId);
    if (!course) throw new NotFoundException('Curso não encontrado.');

    const progress = await this.progressMap(tenantId);
    return {
      category: { id: category.id, label: category.label, emoji: category.emoji },
      course: {
        id: course.id,
        label: course.label,
        emoji: course.emoji,
        tagline: course.tagline,
        description: course.description,
        goals: course.goals,
      },
      stats: this.courseStats(course, progress),
      lessons: course.lessons.map((lesson) => this.lessonSummary(lesson, progress.get(lesson.id))),
    };
  }

  async lesson(tenantId: string, lessonId: string) {
    const lesson = this.loader.getLesson(lessonId);
    if (!lesson) throw new NotFoundException('Aula não encontrada.');

    const row = await this.prisma.lessonProgress.findUnique({
      where: { tenantId_lessonId: { tenantId, lessonId } },
    });
    const category = this.loader.getCategory(lesson.category);
    const course = this.loader.courseOf(lesson);
    const index = course ? course.lessons.findIndex((item) => item.id === lesson.id) : -1;
    const prev = course && index > 0 ? course.lessons[index - 1] : null;
    const next = course && index >= 0 && index < course.lessons.length - 1 ? course.lessons[index + 1] : null;

    return {
      id: lesson.id,
      emoji: lesson.emoji,
      title: lesson.title,
      summary: lesson.summary,
      level: lesson.level,
      minutes: lesson.minutes,
      objectives: lesson.objectives,
      takeaways: lesson.takeaways,
      sources: lesson.sources,
      exercise: lesson.exercise,
      body: lesson.body,
      graded: Boolean(lesson.exercise?.answer),
      categoryId: lesson.category,
      categoryLabel: category?.label || lesson.category,
      courseId: lesson.course,
      courseLabel: course?.label || lesson.course,
      position: index >= 0 ? { index: index + 1, total: course!.lessons.length } : null,
      prevLesson: prev ? this.nav(prev) : null,
      nextLesson: next ? this.nav(next) : null,
      progress: {
        attempts: row?.attempts ?? 0,
        correct: row?.correct ?? false,
        completedAt: row?.completedAt ?? null,
      },
    };
  }

  async search(tenantId: string, query: string) {
    const term = normalizeText(query);
    if (term.length < 2) return { query: query || '', results: [] };
    const tokens = term.split(' ').filter((token) => token.length >= 2);
    const progress = await this.progressMap(tenantId);

    const results = this.loader
      .allLessons()
      .map((lesson) => {
        const title = normalizeText(lesson.title);
        const summary = normalizeText(lesson.summary);
        const objectives = normalizeText(lesson.objectives.join(' '));
        const takeaways = normalizeText(lesson.takeaways.join(' '));
        const text = normalizeText(lesson.text);
        let score = 0;
        for (const token of tokens) {
          if (title.includes(token)) score += 12;
          if (summary.includes(token)) score += 6;
          if (objectives.includes(token) || takeaways.includes(token)) score += 4;
          if (text.includes(token)) score += 1;
        }
        return { lesson, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 24)
      .map(({ lesson }) => {
        const course = this.loader.courseOf(lesson);
        return {
          ...this.lessonSummary(lesson, progress.get(lesson.id)),
          categoryId: lesson.category,
          categoryLabel: this.loader.getCategory(lesson.category)?.label || lesson.category,
          courseId: lesson.course,
          courseLabel: course?.label || lesson.course,
          snippet: this.snippet(lesson.text, tokens),
        };
      });

    return { query: query || '', results };
  }

  // ── Progresso ─────────────────────────────────────────────────────────────

  async complete(tenantId: string, lessonId: string) {
    if (!this.loader.getLesson(lessonId)) throw new NotFoundException('Aula não encontrada.');
    const now = new Date();
    const row = await this.prisma.lessonProgress.upsert({
      where: { tenantId_lessonId: { tenantId, lessonId } },
      create: { tenantId, lessonId, attempts: 0, correct: false, completedAt: now },
      update: { completedAt: now },
    });
    return { ok: true, done: Boolean(row.completedAt), completedAt: row.completedAt };
  }

  async answer(tenantId: string, lessonId: string, value: string) {
    const lesson = this.loader.getLesson(lessonId);
    if (!lesson) throw new NotFoundException('Aula não encontrada.');
    const exercise = lesson.exercise;
    const existing = await this.prisma.lessonProgress.findUnique({
      where: { tenantId_lessonId: { tenantId, lessonId } },
    });

    if (!exercise) {
      return { correct: false, graded: false, expected: '—', explanation: 'Esta aula não tem exercício.' };
    }

    const answer = normalizeText(value);
    let result: { correct: boolean; graded: boolean; expected: string; explanation: string };
    if (exercise.answer) {
      const correct = answer === normalizeText(exercise.answer);
      result = {
        correct,
        graded: true,
        expected: exercise.answer,
        explanation: exercise.explanation || 'Revise a seção teórica desta aula.',
      };
    } else {
      result = {
        correct: false,
        graded: false,
        expected: '—',
        explanation:
          exercise.explanation ||
          'Exercício de análise: compare sua resposta com a teoria e conclua a aula para registrar o progresso.',
      };
    }

    const row = await this.prisma.lessonProgress.upsert({
      where: { tenantId_lessonId: { tenantId, lessonId } },
      create: {
        tenantId,
        lessonId,
        attempts: 1,
        correct: result.correct,
        completedAt: result.correct ? new Date() : null,
      },
      update: {
        attempts: (existing?.attempts ?? 0) + 1,
        correct: result.correct || Boolean(existing?.correct),
        completedAt: result.correct || existing?.completedAt ? new Date() : null,
      },
    });

    return { ...result, attempts: row.attempts, done: Boolean(row.completedAt) };
  }

  // ── Métricas ──────────────────────────────────────────────────────────────

  async metrics(tenantId: string) {
    const progress = await this.progressMap(tenantId);
    const byCategory = this.loader.allCategories().map((category) => {
      const stats = this.categoryStats(category, progress);
      return {
        id: category.id,
        label: category.label,
        emoji: category.emoji,
        ...stats,
        courses: category.courses.map((course) => ({
          id: course.id,
          label: course.label,
          emoji: course.emoji,
          ...this.courseStats(course, progress),
        })),
      };
    });

    const byCourse = this.loader.allCategories().flatMap((category) =>
      category.courses.map((course) => ({
        categoryId: category.id,
        categoryLabel: category.label,
        courseId: course.id,
        courseLabel: course.label,
        emoji: course.emoji,
        ...this.courseStats(course, progress),
      })),
    );

    return {
      generatedAt: new Date().toISOString(),
      totals: this.totalsView(progress),
      streak: this.streak(progress),
      recent: this.recentActivity(progress, 30),
      byCategory,
      byCourse,
      goals: await this.goals(tenantId),
    };
  }

  // ── Objetivos ─────────────────────────────────────────────────────────────

  async goals(tenantId: string) {
    const rows = await this.prisma.learningGoal.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
    const progress = await this.progressMap(tenantId);
    return rows.map((row) => this.goalView(row, progress));
  }

  async createGoal(tenantId: string, dto: CreateGoalDto) {
    const courseId = this.normalizeGoalCourse(dto.kind, dto.courseId);
    const row = await this.prisma.learningGoal.create({
      data: {
        tenantId,
        title: dto.title.trim(),
        kind: dto.kind,
        target: dto.target,
        courseId,
        deadline: dto.deadline ? new Date(dto.deadline) : null,
      },
    });
    const progress = await this.progressMap(tenantId);
    return this.goalView(row, progress);
  }

  async updateGoal(tenantId: string, id: string, dto: UpdateGoalDto) {
    const existing = await this.prisma.learningGoal.findFirst({ where: { id, tenantId } });
    if (!existing) throw new NotFoundException('Objetivo não encontrado.');

    const kind = dto.kind ?? existing.kind;
    const courseId =
      dto.courseId !== undefined || dto.kind !== undefined
        ? this.normalizeGoalCourse(kind, dto.courseId !== undefined ? dto.courseId : existing.courseId ?? undefined)
        : existing.courseId;

    const row = await this.prisma.learningGoal.update({
      where: { id },
      data: {
        title: dto.title?.trim() ?? existing.title,
        kind,
        target: dto.target ?? existing.target,
        courseId,
        deadline: dto.deadline !== undefined ? (dto.deadline ? new Date(dto.deadline) : null) : existing.deadline,
      },
    });
    const progress = await this.progressMap(tenantId);
    return this.goalView(row, progress);
  }

  async deleteGoal(tenantId: string, id: string) {
    const result = await this.prisma.learningGoal.deleteMany({ where: { id, tenantId } });
    if (!result.count) throw new NotFoundException('Objetivo não encontrado.');
    return { ok: true };
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private async progressMap(tenantId: string): Promise<Map<string, ProgressRow>> {
    const rows = await this.prisma.lessonProgress.findMany({ where: { tenantId } });
    return new Map(rows.map((row) => [row.lessonId, row]));
  }

  private courseStats(course: CourseEntry, progress: Map<string, ProgressRow>): CourseStats {
    const total = course.lessons.length;
    const completedLessons = course.lessons.filter((lesson) => progress.get(lesson.id)?.completedAt);
    const minutesTotal = course.lessons.reduce((acc, lesson) => acc + (lesson.minutes || 0), 0);
    const minutesDone = completedLessons.reduce((acc, lesson) => acc + (lesson.minutes || 0), 0);
    return {
      total,
      completed: completedLessons.length,
      percent: total ? Math.round((completedLessons.length / total) * 100) : 0,
      minutesTotal,
      minutesDone,
    };
  }

  private categoryStats(category: CategoryEntry, progress: Map<string, ProgressRow>): CourseStats {
    const coursesStats = category.courses.map((course) => this.courseStats(course, progress));
    const total = coursesStats.reduce((acc, item) => acc + item.total, 0);
    const completed = coursesStats.reduce((acc, item) => acc + item.completed, 0);
    const minutesTotal = coursesStats.reduce((acc, item) => acc + item.minutesTotal, 0);
    const minutesDone = coursesStats.reduce((acc, item) => acc + item.minutesDone, 0);
    return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0, minutesTotal, minutesDone };
  }

  private totalsView(progress: Map<string, ProgressRow>): CourseStats {
    const lessons = this.loader.allLessons();
    const completedLessons = lessons.filter((lesson) => progress.get(lesson.id)?.completedAt);
    const minutesTotal = lessons.reduce((acc, lesson) => acc + (lesson.minutes || 0), 0);
    const minutesDone = completedLessons.reduce((acc, lesson) => acc + (lesson.minutes || 0), 0);
    return {
      total: lessons.length,
      completed: completedLessons.length,
      percent: lessons.length ? Math.round((completedLessons.length / lessons.length) * 100) : 0,
      minutesTotal,
      minutesDone,
    };
  }

  private categoryView(category: CategoryEntry, progress: Map<string, ProgressRow>) {
    const stats = this.categoryStats(category, progress);
    return {
      id: category.id,
      label: category.label,
      emoji: category.emoji,
      description: category.description,
      ...stats,
      courses: category.courses.map((course) => ({
        id: course.id,
        label: course.label,
        emoji: course.emoji,
        tagline: course.tagline,
        description: course.description,
        ...this.courseStats(course, progress),
      })),
    };
  }

  private lessonSummary(lesson: LessonEntry, row?: ProgressRow) {
    return {
      id: lesson.id,
      emoji: lesson.emoji,
      title: lesson.title,
      summary: lesson.summary,
      level: lesson.level,
      minutes: lesson.minutes,
      order: lesson.order,
      attempts: row?.attempts ?? 0,
      correct: row?.correct ?? false,
      completed: Boolean(row?.completedAt),
      completedAt: row?.completedAt ?? null,
    };
  }

  private nav(lesson: LessonEntry) {
    return { id: lesson.id, title: lesson.title, emoji: lesson.emoji };
  }

  private nextLesson(progress: Map<string, ProgressRow>) {
    for (const category of this.loader.allCategories()) {
      for (const course of category.courses) {
        const lesson = course.lessons.find((item) => !progress.get(item.id)?.completedAt);
        if (lesson) {
          return {
            lessonId: lesson.id,
            title: lesson.title,
            emoji: lesson.emoji,
            categoryId: category.id,
            categoryLabel: category.label,
            courseId: course.id,
            courseLabel: course.label,
          };
        }
      }
    }
    return null;
  }

  private streak(progress: Map<string, ProgressRow>): number {
    const days = new Set<string>();
    for (const row of progress.values()) {
      if (row.completedAt) days.add(dayKey(row.completedAt));
    }
    if (!days.size) return 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    // Sequência conta até ontem quando hoje ainda não houve estudo.
    if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let total = 0;
    while (days.has(dayKey(cursor))) {
      total += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return total;
  }

  private recentActivity(progress: Map<string, ProgressRow>, days: number) {
    const counts = new Map<string, number>();
    for (const row of progress.values()) {
      if (!row.completedAt) continue;
      const key = dayKey(row.completedAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const out: Array<{ date: string; count: number }> = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - offset);
      const key = dayKey(date);
      out.push({ date: key, count: counts.get(key) ?? 0 });
    }
    return out;
  }

  private goalView(
    row: { id: string; title: string; kind: string; target: number; courseId: string | null; deadline: Date | null; createdAt: Date },
    progress: Map<string, ProgressRow>,
  ): GoalView {
    const global = this.totalsView(progress);
    let current = 0;
    let target = row.target;
    let scopeLabel = 'Todo o acervo';

    if (row.kind === 'lessons' || row.kind === 'minutes' || row.kind === 'course') {
      const course = row.courseId ? this.findCourse(row.courseId) : null;
      if (row.courseId) scopeLabel = course?.label || row.courseId;
      if (row.kind === 'lessons') {
        current = course ? this.courseStats(course, progress).completed : global.completed;
      } else if (row.kind === 'minutes') {
        current = course ? this.courseStats(course, progress).minutesDone : global.minutesDone;
      } else {
        target = row.target || 100;
        current = course ? this.courseStats(course, progress).percent : global.percent;
      }
    } else if (row.kind === 'streak') {
      current = this.streak(progress);
      scopeLabel = 'Sequência de dias';
    }

    const now = Date.now();
    const daysLeft = row.deadline ? Math.ceil((row.deadline.getTime() - now) / 86_400_000) : null;
    const done = current >= target;
    return {
      id: row.id,
      title: row.title,
      kind: row.kind,
      target,
      courseId: row.courseId,
      scopeLabel,
      deadline: row.deadline,
      current,
      percent: target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0,
      done,
      overdue: !done && Boolean(row.deadline && row.deadline.getTime() < now),
      daysLeft,
      createdAt: row.createdAt,
    };
  }

  private findCourse(key: string): CourseEntry | null {
    if (key.includes('/')) {
      const [categoryId, courseId] = key.split('/');
      const direct = this.loader.getCourse(categoryId, courseId);
      if (direct) return direct;
    }
    for (const category of this.loader.allCategories()) {
      const course = category.courses.find((item) => item.id === key);
      if (course) return course;
    }
    return null;
  }

  private normalizeGoalCourse(kind: string, courseId?: string): string | null {
    if (kind !== 'course' && !courseId) return null;
    if (!courseId) throw new BadRequestException('Informe o curso do objetivo.');
    const course = this.findCourse(courseId);
    if (!course) throw new BadRequestException('Curso do objetivo não encontrado.');
    for (const category of this.loader.allCategories()) {
      if (category.courses.some((item) => item.id === course.id)) {
        return `${category.id}/${course.id}`;
      }
    }
    return courseId;
  }

  private snippet(text: string, tokens: string[]): string {
    const normalized = normalizeText(text);
    const index = tokens
      .map((token) => normalized.indexOf(token))
      .filter((position) => position >= 0)
      .sort((a, b) => a - b)[0];
    if (index == null) return text.slice(0, 180);
    const start = Math.max(0, index - 60);
    const end = Math.min(text.length, index + 140);
    const piece = text.slice(start, end).trim();
    return `${start > 0 ? '…' : ''}${piece}${end < text.length ? '…' : ''}`;
  }
}
