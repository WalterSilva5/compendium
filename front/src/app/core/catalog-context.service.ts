import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { TreeCategory, TreeCourse, TreeLesson, TreeResponse } from './catalog.types';

/**
 * Cache compartilhado da árvore do acervo.
 *
 * O shell usa os rótulos para o breadcrumb global; a página da árvore usa a
 * mesma resposta para a navegação lateral, sem duplicar a chamada.
 */
@Injectable({ providedIn: 'root' })
export class CatalogContextService {
  private readonly api = inject(ApiService);

  readonly tree = signal<TreeResponse | null>(null);
  readonly error = signal<string | null>(null);
  private loading = false;

  load(force = false) {
    if (this.loading) return;
    if (!force && this.tree()) return;

    this.loading = true;
    this.error.set(null);
    this.api.get<TreeResponse>('/catalog/tree').subscribe({
      next: (tree) => {
        this.tree.set(tree);
        this.loading = false;
      },
      error: () => {
        this.error.set('Não foi possível carregar a árvore de conteúdos.');
        this.loading = false;
      },
    });
  }

  category(id: string | null): TreeCategory | null {
    if (!id) return null;
    return this.tree()?.categories.find((category) => category.id === id) ?? null;
  }

  course(categoryId: string | null, courseId: string | null): TreeCourse | null {
    if (!courseId) return null;
    return this.category(categoryId)?.courses.find((course) => course.id === courseId) ?? null;
  }

  lesson(
    categoryId: string | null,
    courseId: string | null,
    lessonId: string | null,
  ): TreeLesson | null {
    if (!lessonId) return null;
    return this.course(categoryId, courseId)?.lessons.find((lesson) => lesson.id === lessonId) ?? null;
  }
}
