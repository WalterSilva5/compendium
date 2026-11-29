import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';
import { CourseResponse } from '../../core/catalog.types';

@Component({
  selector: 'app-course',
  imports: [ButtonModule, CardModule, TagModule],
  template: `
    @if (data(); as view) {
      <p class="muted small" style="margin-bottom:6px">
        <a style="cursor:pointer" (click)="back()">Aprender</a> · {{ view.category.emoji }} {{ view.category.label }}
      </p>
      <h1 class="page-title">{{ view.course.emoji }} {{ view.course.label }}</h1>
      @if (view.course.tagline) {
        <p class="page-sub"><strong>{{ view.course.tagline }}</strong></p>
      }
      @if (view.course.description) {
        <p class="small" style="max-width:900px;margin-top:-12px">{{ view.course.description }}</p>
      }
      @if (view.course.goals.length) {
        <p class="muted small">🎯 {{ view.course.goals.join(' · ') }}</p>
      }

      <p-card styleClass="mt-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <strong>{{ view.stats.completed }} de {{ view.stats.total }} aulas concluídas</strong>
            <span class="muted small"> · {{ view.stats.percent }}% · ~{{ view.stats.minutesTotal }} min</span>
          </div>
          @if (view.stats.completed < view.stats.total) {
            <p-button label="Continuar curso" size="small" icon="pi pi-play" (onClick)="openNext()" />
          } @else {
            <p-tag value="curso concluído" severity="success" />
          }
        </div>
        <div class="progress" style="margin-top:10px">
          <div class="progress-fill" [style.width.%]="view.stats.percent"></div>
        </div>
      </p-card>

      <div class="list" style="margin-top:16px">
        @for (lesson of view.lessons; track lesson.id; let i = $index) {
          <button class="catalog-lesson-row" type="button" (click)="openLesson(lesson.id)">
            <span class="catalog-lesson-index">{{ i + 1 }}</span>
            <span class="catalog-result-emoji">{{ lesson.emoji }}</span>
            <span class="catalog-result-body">
              <strong>{{ lesson.title }}</strong>
              <span class="muted small">{{ lesson.summary }}</span>
              <span class="muted small">⏱ ~{{ lesson.minutes }} min · {{ lesson.level }}</span>
            </span>
            <span class="catalog-result-meta">
              @if (lesson.completed) {
                <p-tag value="concluída" severity="success" />
              } @else if (lesson.correct) {
                <p-tag value="exercício ok" severity="info" />
              } @else if (lesson.attempts > 0) {
                <p-tag value="{{ lesson.attempts }} tentativa(s)" severity="warn" />
              }
              <i class="pi pi-chevron-right" aria-hidden="true"></i>
            </span>
          </button>
        }
      </div>
    } @else {
      <p class="muted">Carregando curso…</p>
    }
  `,
})
export class CourseComponent {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly data = signal<CourseResponse | null>(null);
  private categoryId = '';
  private courseId = '';

  constructor() {
    this.route.paramMap.subscribe((params) => {
      this.categoryId = params.get('category') || '';
      this.courseId = params.get('course') || '';
      this.load();
    });
  }

  load() {
    this.data.set(null);
    this.api
      .get<CourseResponse>(
        `/catalog/courses/${encodeURIComponent(this.categoryId)}/${encodeURIComponent(this.courseId)}`,
      )
      .subscribe({ next: (res) => this.data.set(res) });
  }

  openLesson(id: string) {
    this.router.navigate(['/app/catalog', this.categoryId, this.courseId, id]);
  }

  openNext() {
    const next = this.data()?.lessons.find((lesson) => !lesson.completed);
    if (next) this.openLesson(next.id);
  }

  back() {
    this.router.navigate(['/app/catalog']);
  }
}
