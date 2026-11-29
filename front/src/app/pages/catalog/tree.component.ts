import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ApiService } from '../../core/api.service';
import { CourseStats, TreeCategory, TreeCourse, TreeResponse } from '../../core/catalog.types';

@Component({
  selector: 'app-tree',
  imports: [FormsModule, RouterLink, CardModule],
  template: `
    <h1 class="page-title">Árvore de conteúdos</h1>
    <p class="page-sub">
      Todo o acervo em hierarquia: categoria → curso → aula. Clique para expandir e abrir qualquer aula.
    </p>

    @if (data(); as tree) {
        <div class="cards" style="margin-bottom:16px">
        <div class="card">
          <h3>Categorias</h3>
          <div class="value">{{ tree.categories.length }}</div>
        </div>
        <div class="card">
          <h3>Cursos</h3>
          <div class="value">{{ courseCount() }}</div>
        </div>
        <div class="card">
          <h3>Aulas</h3>
          <div class="value">{{ tree.totals.total }}</div>
          <div class="hint">{{ tree.totals.completed }} concluída(s) · {{ tree.totals.percent }}%</div>
        </div>
        <div class="card">
          <h3>Tempo total</h3>
          <div class="value">~{{ tree.totals.minutesTotal }} min</div>
        </div>
      </div>

      <p-card>
        <div class="catalog-search">
          <i class="pi pi-search" aria-hidden="true"></i>
          <input
            class="input"
            [(ngModel)]="query"
            (ngModelChange)="filter.set($event)"
            placeholder="Filtrar por categoria, curso ou aula…"
            aria-label="Filtrar árvore"
          />
        </div>
      </p-card>

      <div style="margin-top:16px">
        @for (category of view(); track category.id) {
          <details class="tree-category">
            <summary>
              <span class="tree-emoji">{{ category.emoji }}</span>
              <strong>{{ category.label }}</strong>
              <span class="muted small">
                {{ category.completed }}/{{ category.total }} aulas · {{ category.percent }}% · ~{{ category.minutesTotal }} min
              </span>
            </summary>
            @if (category.description) {
              <p class="muted small" style="margin:8px 0 10px">{{ category.description }}</p>
            }
            @for (course of category.courses; track course.id) {
              <details class="tree-course">
                <summary>
                  <span class="tree-emoji">{{ course.emoji }}</span>
                  <strong>{{ course.label }}</strong>
                  <span class="muted small">
                    {{ course.completed }}/{{ course.total }} · {{ course.percent }}%
                  </span>
                </summary>
                @if (course.tagline) {
                  <p class="muted small" style="margin:6px 0 8px">{{ course.tagline }}</p>
                }
                <ul class="tree-lessons">
                  @for (lesson of course.lessons; track lesson.id) {
                    <li>
                      <a [routerLink]="['/app/catalog', category.id, course.id, lesson.id]">
                        <span class="tree-emoji">{{ lesson.emoji }}</span>
                        <span class="tree-lesson-title">{{ lesson.title }}</span>
                        <span class="muted small">{{ lesson.level }} · {{ lesson.minutes }} min</span>
                        @if (lesson.completed) {
                          <span class="badge ok">concluída</span>
                        }
                      </a>
                    </li>
                  }
                </ul>
              </details>
            }
          </details>
        } @empty {
          <p class="muted">Nenhum item encontrado para o filtro.</p>
        }
      </div>
    } @else {
      <p class="muted">Carregando árvore…</p>
    }
  `,
})
export class TreeComponent {
  private readonly api = inject(ApiService);

  readonly data = signal<TreeResponse | null>(null);
  readonly filter = signal('');
  query = '';

  readonly view = computed<TreeCategory[]>(() => {
    const tree = this.data();
    if (!tree) return [];
    const term = this.filter().trim().toLowerCase();
    if (!term) return tree.categories;

    return tree.categories
      .map((category) => {
        const courses = category.courses
          .map((course) => {
            const matchesCourse = course.label.toLowerCase().includes(term);
            const lessons = course.lessons.filter((lesson) => lesson.title.toLowerCase().includes(term));
            if (!matchesCourse && !lessons.length) return null;
            return {
              ...course,
              lessons: matchesCourse && !lessons.length ? course.lessons : lessons,
            } as TreeCourse;
          })
          .filter((course): course is TreeCourse => Boolean(course));
        const matchesCategory = category.label.toLowerCase().includes(term);
        if (!matchesCategory && !courses.length) return null;
        return {
          ...category,
          courses: matchesCategory && !courses.length ? category.courses : courses,
        } as TreeCategory;
      })
      .filter((category): category is TreeCategory => Boolean(category));
  });

  constructor() {
    this.api.get<TreeResponse>('/catalog/tree').subscribe({ next: (res) => this.data.set(res) });
  }

  courseCount(): number {
    return (this.data()?.categories || []).reduce((acc, category) => acc + category.courses.length, 0);
  }
}
