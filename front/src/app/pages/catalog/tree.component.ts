import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CatalogContextService } from '../../core/catalog-context.service';
import { TreeCategory, TreeCourse, TreeLesson } from '../../core/catalog.types';

type TreeMode = 'categories' | 'courses' | 'lessons';
type ResultKind = 'category' | 'course' | 'lesson';

interface SearchResult {
  kind: ResultKind;
  label: string;
  emoji: string;
  meta: string;
  category: TreeCategory;
  course?: TreeCourse;
  lesson?: TreeLesson;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function matches(value: string, term: string): boolean {
  return normalize(value).includes(term);
}

/**
 * Navegador do acervo em três níveis (categoria → curso → aula).
 *
 * A coluna esquerda é a árvore persistente; a direita mostra o nível atual.
 * A posição fica nos query params (`?category=...&course=...`), o que mantém
 * o breadcrumb global, o botão voltar e o histórico do navegador em sincronia.
 */
@Component({
  selector: 'app-tree',
  imports: [FormsModule, RouterLink],
  template: `
    <h1 class="page-title">Árvore de conteúdos</h1>
    <p class="page-sub">Navegue pela árvore ao lado ou use a busca. Cada nível mostra apenas o que importa.</p>

    @if (data(); as tree) {
      <div class="tree-search">
        <i class="pi pi-search" aria-hidden="true"></i>
        <input
          class="input"
          [(ngModel)]="query"
          (ngModelChange)="filter.set($event)"
          placeholder="Buscar categoria, curso ou aula…"
          aria-label="Buscar na árvore"
        />
        @if (query) {
          <button type="button" class="tree-clear" (click)="clearSearch()" aria-label="Limpar busca">
            <i class="pi pi-times"></i>
          </button>
        }
      </div>

      <div class="tree-browser">
        <aside class="tree-nav" aria-label="Árvore de navegação">
          <div class="tree-nav-head">
            <strong>Navegar</strong>
            <span class="muted small">{{ tree.categories.length }} categorias</span>
          </div>

          <button
            type="button"
            class="tree-nav-root"
            [class.active]="!categoryId()"
            (click)="backToCategories()"
          >
            <i class="pi pi-th-large" aria-hidden="true"></i> Todas as categorias
          </button>

          @for (cat of tree.categories; track cat.id) {
            <div class="tree-nav-row">
              <button
                type="button"
                class="tree-nav-toggle"
                (click)="toggleCategory(cat)"
                [attr.aria-expanded]="expanded().has(cat.id)"
                [attr.aria-label]="'Expandir ' + cat.label"
              >
                <i
                  class="pi"
                  [class.pi-chevron-right]="!expanded().has(cat.id)"
                  [class.pi-chevron-down]="expanded().has(cat.id)"
                  aria-hidden="true"
                ></i>
              </button>
              <button
                type="button"
                class="tree-nav-label"
                [class.active]="categoryId() === cat.id"
                (click)="selectCategory(cat)"
              >
                <span class="tree-emoji">{{ cat.emoji }}</span>
                <span class="tree-nav-text">{{ cat.label }}</span>
                <span class="tree-nav-count">{{ cat.courses.length }}</span>
              </button>
            </div>

            @if (expanded().has(cat.id)) {
              @for (course of cat.courses; track course.id) {
                <button
                  type="button"
                  class="tree-nav-course"
                  [class.active]="courseId() === course.id"
                  (click)="selectCourse(cat, course)"
                >
                  <span class="tree-emoji">{{ course.emoji }}</span>
                  <span class="tree-nav-text">{{ course.label }}</span>
                  @if (course.completed > 0) {
                    <span class="tree-nav-count">{{ course.percent }}%</span>
                  }
                </button>
              }
            }
          }
        </aside>

        <section class="tree-main">
          @if (filter().trim()) {
            <section class="tree-results" aria-label="Resultados da busca">
              <div class="tree-results-head">
                <h2>Resultados</h2>
                <span class="muted small">{{ resultsTotal() }} item(ns)</span>
              </div>

              @for (
                result of visibleResults();
                track result.kind + '-' + result.category.id + '-' + (result.course?.id || '') + '-' + (result.lesson?.id || '')
              ) {
                <button type="button" class="tree-result" (click)="openResult(result)">
                  <span class="tree-emoji">{{ result.emoji }}</span>
                  <span class="tree-result-body">
                    <span class="tree-result-title">{{ result.label }}</span>
                    <span class="muted small">{{ result.meta }}</span>
                  </span>
                  <span class="tree-type">
                    {{ result.kind === 'category' ? 'categoria' : result.kind === 'course' ? 'curso' : 'aula' }}
                  </span>
                  <i class="pi pi-arrow-right" aria-hidden="true"></i>
                </button>
              } @empty {
                <div class="tree-empty">
                  <i class="pi pi-search" aria-hidden="true"></i>
                  <strong>Nenhum resultado para “{{ query }}”</strong>
                  <span class="muted small">Tente outro termo ou limpe a busca para navegar pela árvore.</span>
                  <button type="button" class="btn secondary" (click)="clearSearch()">Limpar busca</button>
                </div>
              }

              @if (resultsTotal() > visibleResults().length) {
                <p class="muted small">
                  Mostrando {{ visibleResults().length }} de {{ resultsTotal() }}. Refine a busca para ver menos itens.
                </p>
              }
            </section>
          } @else {
            @switch (mode()) {
              @case ('categories') {
                <div class="tree-stats">
                  <span><strong>{{ tree.categories.length }}</strong> categorias</span>
                  <span><strong>{{ courseCount() }}</strong> cursos</span>
                  <span><strong>{{ tree.totals.total }}</strong> aulas</span>
                  <span><strong>{{ tree.totals.completed }}</strong> concluídas · {{ tree.totals.percent }}%</span>
                  <span>~{{ tree.totals.minutesTotal }} min</span>
                </div>

                @if (continueLesson(); as next) {
                  <div class="tree-continue">
                    <div>
                      <span class="muted small">Continuar estudando</span>
                      <strong>{{ next.lesson.title }}</strong>
                      <span class="muted small">{{ next.category.label }} · {{ next.course.label }}</span>
                    </div>
                    <a class="btn" [routerLink]="['/app/catalog', next.category.id, next.course.id, next.lesson.id]">
                      <i class="pi pi-play" aria-hidden="true"></i> Continuar
                    </a>
                  </div>
                }

                <div class="tree-grid">
                  @for (category of categoryCards(); track category.id) {
                    <button
                      type="button"
                      class="tree-card"
                      (click)="selectCategory(category)"
                      [attr.aria-label]="'Abrir categoria ' + category.label"
                    >
                      <span class="tree-card-top">
                        <span class="tree-emoji">{{ category.emoji }}</span>
                        <span class="tree-card-count">{{ category.courses.length }} cursos</span>
                      </span>
                      <strong>{{ category.label }}</strong>
                      <span class="tree-card-desc">{{ category.description }}</span>
                      <span class="tree-card-meta">
                        {{ category.completed }}/{{ category.total }} aulas · {{ category.percent }}% · ~{{ category.minutesTotal }} min
                      </span>
                      <span class="progress">
                        <span class="progress-fill" [style.width.%]="category.percent"></span>
                      </span>
                    </button>
                  }
                </div>
              }

              @case ('courses') {
                @if (category(); as cat) {
                  <button type="button" class="tree-back" (click)="backToCategories()">
                    <i class="pi pi-arrow-left" aria-hidden="true"></i> Categorias
                  </button>

                  <div class="tree-head">
                    <span class="tree-emoji">{{ cat.emoji }}</span>
                    <div>
                      <h2>{{ cat.label }}</h2>
                      <p class="muted small">{{ cat.description }}</p>
                      <span class="tree-card-meta">
                        {{ cat.courses.length }} cursos · {{ cat.completed }}/{{ cat.total }} aulas · {{ cat.percent }}%
                      </span>
                    </div>
                  </div>

                  <div class="tree-grid">
                    @for (course of courseCards(); track course.id) {
                      <button
                        type="button"
                        class="tree-card"
                        (click)="selectCourse(cat, course)"
                        [attr.aria-label]="'Abrir curso ' + course.label"
                      >
                        <span class="tree-card-top">
                          <span class="tree-emoji">{{ course.emoji }}</span>
                          <span class="tree-card-count">{{ course.total }} aulas</span>
                        </span>
                        <strong>{{ course.label }}</strong>
                        <span class="tree-card-desc">{{ course.tagline }}</span>
                        <span class="tree-card-meta">
                          {{ course.completed }}/{{ course.total }} · {{ course.percent }}% · ~{{ course.minutesTotal }} min
                        </span>
                        <span class="progress">
                          <span class="progress-fill" [style.width.%]="course.percent"></span>
                        </span>
                      </button>
                    }
                  </div>
                }
              }

              @case ('lessons') {
                @if (course(); as co) {
                  @if (category(); as cat) {
                    <button type="button" class="tree-back" (click)="backToCourses()">
                      <i class="pi pi-arrow-left" aria-hidden="true"></i> {{ cat.label }}
                    </button>

                    <div class="tree-head">
                      <span class="tree-emoji">{{ co.emoji }}</span>
                      <div>
                        <h2>{{ co.label }}</h2>
                        <p class="muted small">{{ co.tagline }}</p>
                        <span class="tree-card-meta">
                          {{ co.completed }}/{{ co.total }} aulas · {{ co.percent }}% · ~{{ co.minutesTotal }} min
                        </span>
                      </div>
                      @if (nextInCourse(); as next) {
                        <a class="btn" [routerLink]="lessonLink(next)">
                          <i class="pi pi-play" aria-hidden="true"></i> Continuar
                        </a>
                      }
                    </div>

                    <ol class="tree-lessons">
                      @for (lesson of co.lessons; track lesson.id; let i = $index) {
                        <li>
                          <a [routerLink]="lessonLink(lesson)">
                            <span class="tree-lesson-index">{{ i + 1 }}</span>
                            <span class="tree-emoji">{{ lesson.emoji }}</span>
                            <span class="tree-lesson-body">
                              <strong>{{ lesson.title }}</strong>
                              <span class="muted small">{{ lesson.level }} · {{ lesson.minutes }} min</span>
                            </span>
                            @if (lesson.completed) {
                              <span class="badge ok">concluída</span>
                            }
                            <i class="pi pi-arrow-right tree-lesson-arrow" aria-hidden="true"></i>
                          </a>
                        </li>
                      }
                    </ol>
                  }
                }
              }
            }
          }
        </section>
      </div>
    } @else if (error()) {
      <div class="tree-empty">
        <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
        <strong>{{ error() }}</strong>
        <span class="muted small">Verifique se a API local está respondendo.</span>
        <button type="button" class="btn secondary" (click)="load()">Tentar de novo</button>
      </div>
    } @else {
      <div class="tree-empty">
        <i class="pi pi-spin pi-spinner" aria-hidden="true"></i>
        <strong>Carregando árvore…</strong>
      </div>
    }
  `,
})
export class TreeComponent {
  private readonly context = inject(CatalogContextService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly data = this.context.tree;
  readonly error = this.context.error;
  readonly filter = signal('');
  readonly expanded = signal<Set<string>>(new Set());
  readonly categoryId = signal<string | null>(null);
  readonly courseId = signal<string | null>(null);

  query = '';

  readonly category = computed(() => this.context.category(this.categoryId()));
  readonly course = computed(() => this.context.course(this.categoryId(), this.courseId()));
  readonly mode = computed<TreeMode>(() =>
    this.course() ? 'lessons' : this.category() ? 'courses' : 'categories',
  );

  readonly courseCount = computed(() =>
    (this.data()?.categories ?? []).reduce((total, category) => total + category.courses.length, 0),
  );

  /** Cursos com progresso vêm primeiro; depois os intocados na ordem do acervo. */
  readonly categoryCards = computed<TreeCategory[]>(() => {
    const categories = this.data()?.categories ?? [];
    return [...categories].sort((a, b) => {
      const startedA = a.completed > 0 ? 1 : 0;
      const startedB = b.completed > 0 ? 1 : 0;
      if (startedA !== startedB) return startedB - startedA;
      if (startedA && startedB && a.percent !== b.percent) return b.percent - a.percent;
      return a.order - b.order;
    });
  });

  readonly courseCards = computed<TreeCourse[]>(() => {
    const courses = this.category()?.courses ?? [];
    return [...courses].sort((a, b) => {
      const startedA = a.completed > 0 ? 1 : 0;
      const startedB = b.completed > 0 ? 1 : 0;
      if (startedA !== startedB) return startedB - startedA;
      if (startedA && startedB && a.percent !== b.percent) return b.percent - a.percent;
      return a.order - b.order;
    });
  });

  /**
   * Retoma o curso com maior progresso (percentual) que ainda tenha aula
   * pendente. Sem progresso, cai na primeira aula pendente do acervo.
   */
  readonly continueLesson = computed<{
    category: TreeCategory;
    course: TreeCourse;
    lesson: TreeLesson;
  } | null>(() => {
    let best: { category: TreeCategory; course: TreeCourse; lesson: TreeLesson } | null = null;
    for (const category of this.data()?.categories ?? []) {
      for (const course of category.courses) {
        if (course.completed === 0 || course.percent >= 100) continue;
        const lesson = course.lessons.find((item) => !item.completed);
        if (!lesson) continue;
        if (!best || course.percent > best.course.percent) {
          best = { category, course, lesson };
        }
      }
    }
    if (best) return best;

    for (const category of this.data()?.categories ?? []) {
      for (const course of category.courses) {
        const lesson = course.lessons.find((item) => !item.completed);
        if (lesson) return { category, course, lesson };
      }
    }
    return null;
  });

  readonly nextInCourse = computed<TreeLesson | null>(() => {
    const course = this.course();
    return course?.lessons.find((lesson) => !lesson.completed) ?? null;
  });

  readonly results = computed<SearchResult[]>(() => {
    const tree = this.data();
    const term = normalize(this.filter().trim());
    if (!tree || !term) return [];

    const results: SearchResult[] = [];
    for (const category of tree.categories) {
      if (matches(`${category.label} ${category.description}`, term)) {
        results.push({
          kind: 'category',
          label: category.label,
          emoji: category.emoji,
          meta: `${category.courses.length} cursos · ${category.total} aulas`,
          category,
        });
      }

      for (const course of category.courses) {
        if (matches(`${course.label} ${course.tagline}`, term)) {
          results.push({
            kind: 'course',
            label: course.label,
            emoji: course.emoji,
            meta: `${category.label} · ${course.total} aulas · ${course.percent}%`,
            category,
            course,
          });
        }

        for (const lesson of course.lessons) {
          if (matches(lesson.title, term)) {
            results.push({
              kind: 'lesson',
              label: lesson.title,
              emoji: lesson.emoji,
              meta: `${category.label} · ${course.label} · ${lesson.level} · ${lesson.minutes} min`,
              category,
              course,
              lesson,
            });
          }
        }
      }
    }
    return results;
  });

  readonly resultsTotal = computed(() => this.results().length);
  readonly visibleResults = computed(() => this.results().slice(0, 60));

  constructor() {
    this.context.load();
    this.route.queryParamMap.subscribe((params) => {
      const categoryId = params.get('category');
      const courseId = params.get('course');
      this.categoryId.set(categoryId);
      this.courseId.set(categoryId ? courseId : null);
      if (categoryId) {
        this.expanded.update((current) => new Set(current).add(categoryId));
      }
    });
  }

  load() {
    this.context.load(true);
  }

  toggleCategory(category: TreeCategory) {
    this.expanded.update((current) => {
      const next = new Set(current);
      if (next.has(category.id)) next.delete(category.id);
      else next.add(category.id);
      return next;
    });
  }

  selectCategory(category: TreeCategory) {
    this.expanded.update((current) => new Set(current).add(category.id));
    this.clearSearch();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category.id },
    });
    this.scrollTop();
  }

  selectCourse(category: TreeCategory, course: TreeCourse) {
    this.expanded.update((current) => new Set(current).add(category.id));
    this.clearSearch();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: category.id, course: course.id },
    });
    this.scrollTop();
  }

  backToCategories() {
    void this.router.navigate([], { relativeTo: this.route, queryParams: {} });
    this.scrollTop();
  }

  backToCourses() {
    const categoryId = this.categoryId();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: categoryId ? { category: categoryId } : {},
    });
    this.scrollTop();
  }

  clearSearch() {
    this.query = '';
    this.filter.set('');
  }

  openResult(result: SearchResult) {
    if (result.kind === 'lesson' && result.course && result.lesson) {
      this.clearSearch();
      void this.router.navigate([
        '/app/catalog',
        result.category.id,
        result.course.id,
        result.lesson.id,
      ]);
      return;
    }

    if (result.kind === 'course' && result.course) {
      this.selectCourse(result.category, result.course);
      return;
    }

    this.selectCategory(result.category);
  }

  lessonLink(lesson: TreeLesson): string[] {
    const category = this.category();
    const course = this.course();
    if (!category || !course) return [];
    return ['/app/catalog', category.id, course.id, lesson.id];
  }

  private scrollTop() {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }
}
