import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';
import { ContinueRef, HomeResponse, SearchResponse, SearchResult } from '../../core/catalog.types';

@Component({
  selector: 'app-catalog',
  imports: [FormsModule, ButtonModule, CardModule, TagModule],
  template: `
    <h1 class="page-title">Aprender</h1>
    <p class="page-sub">
      Todo o acervo do Compendium — cursos, aulas e exercícios — disponível offline, sem depender de
      internet. Escolha uma categoria ou busque por assunto.
    </p>

    <p-card>
      <div class="catalog-search">
        <i class="pi pi-search" aria-hidden="true"></i>
        <input
          class="input"
          [(ngModel)]="query"
          (ngModelChange)="onQuery($event)"
          placeholder="Buscar aulas, cursos e assuntos…"
          aria-label="Buscar no acervo"
        />
      </div>
      @if (searching()) {
        <p class="muted small" style="margin:8px 0 0">Buscando…</p>
      }
    </p-card>

    @if (searchResults().length) {
      <div class="section">
        <div class="track-head">
          <h2>Resultados da busca</h2>
          <span class="muted small">{{ searchResults().length }} aula(s)</span>
        </div>
        <div class="list">
          @for (result of searchResults(); track result.id) {
            <button class="catalog-result" type="button" (click)="openResult(result)">
              <span class="catalog-result-emoji">{{ result.emoji }}</span>
              <span class="catalog-result-body">
                <strong>{{ result.title }}</strong>
                <span class="muted small">{{ result.categoryLabel }} · {{ result.courseLabel }}</span>
                <span class="muted small">{{ result.snippet }}</span>
              </span>
              <span class="catalog-result-meta">
                @if (result.completed) {
                  <p-tag value="concluída" severity="success" />
                }
                <span class="muted small">⏱ {{ result.minutes }} min</span>
              </span>
            </button>
          }
        </div>
      </div>
    } @else {
      @if (home()?.continue; as next) {
        <p-card styleClass="mt-card">
          <div class="catalog-continue">
            <div>
              <span class="muted small">Continuar de onde parou</span>
              <h3 style="margin:4px 0">{{ next.emoji }} {{ next.title }}</h3>
              <span class="muted small">{{ next.categoryLabel }} · {{ next.courseLabel }}</span>
            </div>
            <p-button label="Continuar" icon="pi pi-play" (onClick)="openContinue(next)" />
          </div>
        </p-card>
      }

      <div class="cards" style="margin-top:16px">
        <p-card header="Aulas concluídas">
          <div class="stat-value">{{ home()?.totals?.completed ?? 0 }}/{{ home()?.totals?.total ?? 0 }}</div>
          <div class="stat-hint">{{ home()?.totals?.percent ?? 0 }}% do acervo</div>
          <div class="progress" style="margin-top:10px">
            <div class="progress-fill" [style.width.%]="home()?.totals?.percent ?? 0"></div>
          </div>
        </p-card>
        <p-card header="Tempo estudado">
          <div class="stat-value">~{{ home()?.totals?.minutesDone ?? 0 }} min</div>
          <div class="stat-hint">de {{ home()?.totals?.minutesTotal ?? 0 }} min no acervo</div>
        </p-card>
        <p-card header="Sequência">
          <div class="stat-value">{{ home()?.streak ?? 0 }} dia(s)</div>
          <div class="stat-hint">estudando sem interromper</div>
        </p-card>
        <p-card header="Cursos">
          <div class="stat-value">{{ courseCount() }}</div>
          <div class="stat-hint">{{ home()?.categories?.length ?? 0 }} categorias</div>
        </p-card>
      </div>

      @for (category of home()?.categories || []; track category.id) {
        <div class="section">
          <div class="track-head">
            <h2>{{ category.emoji }} {{ category.label }}</h2>
            <span class="muted small">
              {{ category.completed }}/{{ category.total }} aulas · {{ category.percent }}% · ~{{ category.minutesTotal }} min
            </span>
          </div>
          @if (category.description) {
            <p class="muted small" style="margin:4px 0 8px;max-width:900px">{{ category.description }}</p>
          }
          <div class="progress" style="max-width:420px;margin-bottom:12px">
            <div class="progress-fill" [style.width.%]="category.percent"></div>
          </div>
          <div class="cards">
            @for (course of category.courses; track course.id) {
              <p-card>
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
                  <div>
                    <h3 style="margin:0">{{ course.emoji }} {{ course.label }}</h3>
                    @if (course.tagline) {
                      <span class="muted small">{{ course.tagline }}</span>
                    }
                  </div>
                  @if (course.completed === course.total && course.total > 0) {
                    <p-tag value="100%" severity="success" />
                  }
                </div>
                <div class="progress" style="margin:12px 0 6px">
                  <div class="progress-fill" [style.width.%]="course.percent"></div>
                </div>
                <span class="muted small">
                  {{ course.completed }}/{{ course.total }} aulas · {{ course.percent }}% · ~{{ course.minutesTotal }} min
                </span>
                <div style="margin-top:12px">
                  <p-button
                    label="Abrir curso"
                    size="small"
                    icon="pi pi-arrow-right"
                    iconPos="right"
                    (onClick)="openCourse(category.id, course.id)"
                  />
                </div>
              </p-card>
            }
          </div>
        </div>
      }
    }
  `,
})
export class CatalogComponent {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly home = signal<HomeResponse | null>(null);
  readonly searchResults = signal<SearchResult[]>([]);
  readonly searching = signal(false);
  query = '';
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.api.get<HomeResponse>('/catalog/home').subscribe({
      next: (res) => this.home.set(res),
    });
  }

  courseCount(): number {
    return (this.home()?.categories || []).reduce((acc, category) => acc + category.courses.length, 0);
  }

  onQuery(value: string) {
    clearTimeout(this.searchTimer);
    const term = String(value || '').trim();
    if (term.length < 2) {
      this.searchResults.set([]);
      this.searching.set(false);
      return;
    }
    this.searching.set(true);
    this.searchTimer = setTimeout(() => {
      this.api.get<SearchResponse>(`/catalog/search?q=${encodeURIComponent(term)}`).subscribe({
        next: (res) => {
          this.searchResults.set(res.results);
          this.searching.set(false);
        },
        error: () => this.searching.set(false),
      });
    }, 250);
  }

  openCourse(categoryId: string, courseId: string) {
    this.router.navigate(['/app/catalog', categoryId, courseId]);
  }

  openResult(result: SearchResult) {
    this.router.navigate(['/app/catalog', result.categoryId, result.courseId, result.id]);
  }

  openContinue(ref: ContinueRef) {
    this.router.navigate(['/app/catalog', ref.categoryId, ref.courseId, ref.lessonId]);
  }
}
