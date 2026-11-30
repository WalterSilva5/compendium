import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsCoreOption } from 'echarts/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { MetricsResponse } from '../../core/catalog.types';
import { chartPalette, tooltipStyle } from '../../shared/charts/chart-theme';

@Component({
  selector: 'app-progress',
  imports: [NgxEchartsDirective, ButtonModule, CardModule, TagModule],
  template: `
    <div class="toolbar">
      <div>
        <h1 class="page-title" style="margin:0">Progresso</h1>
        <p class="page-sub" style="margin:4px 0 0">Suas métricas de estudo no acervo.</p>
      </div>
      <p-button label="Objetivos" icon="pi pi-flag" severity="secondary" [outlined]="true" (onClick)="openGoals()" />
    </div>

    @if (data(); as view) {
      <div class="cards">
        <p-card header="Aulas concluídas">
          <div class="stat-value">{{ view.totals.completed }}/{{ view.totals.total }}</div>
          <div class="stat-hint">{{ view.totals.percent }}% do acervo</div>
          <div class="progress" style="margin-top:10px">
            <div class="progress-fill" [style.width.%]="view.totals.percent"></div>
          </div>
        </p-card>
        <p-card header="Tempo estudado">
          <div class="stat-value">~{{ view.totals.minutesDone }} min</div>
          <div class="stat-hint">de {{ view.totals.minutesTotal }} min no acervo</div>
        </p-card>
        <p-card header="Sequência">
          <div class="stat-value">{{ view.streak }} dia(s)</div>
          <div class="stat-hint">estudando sem interromper</div>
        </p-card>
        <p-card header="Objetivos">
          <div class="stat-value">{{ view.goals.length }}</div>
          <div class="stat-hint">{{ doneGoals() }} concluído(s)</div>
        </p-card>
      </div>

      <div class="cards" style="margin-top:16px">
        <p-card header="Progresso por categoria">
          <div echarts [options]="categoryOptions()" [autoResize]="true" class="echart"></div>
        </p-card>
        <p-card header="Conclusões nos últimos 30 dias">
          <div echarts [options]="recentOptions()" [autoResize]="true" class="echart"></div>
        </p-card>
      </div>

      <div class="section">
        <div class="track-head">
          <h2>Por curso</h2>
          <span class="muted small">{{ view.byCourse.length }} cursos</span>
        </div>
        <div class="list">
          @for (course of view.byCourse; track course.categoryId + '/' + course.courseId) {
            <button class="catalog-lesson-row" type="button" (click)="openCourse(course.categoryId, course.courseId)">
              <span class="catalog-result-emoji">{{ course.emoji }}</span>
              <span class="catalog-result-body">
                <strong>{{ course.courseLabel }}</strong>
                <span class="muted small">{{ course.categoryLabel }}</span>
                <span class="progress" style="max-width:420px;margin-top:6px">
                  <span class="progress-fill" [style.width.%]="course.percent"></span>
                </span>
              </span>
              <span class="catalog-result-meta">
                <strong>{{ course.percent }}%</strong>
                <span class="muted small">{{ course.completed }}/{{ course.total }} · ~{{ course.minutesDone }} min</span>
              </span>
            </button>
          }
        </div>
      </div>

      <div class="section">
        <div class="track-head">
          <h2>Objetivos</h2>
          <p-button label="Gerenciar" size="small" [text]="true" (onClick)="openGoals()" />
        </div>
        @if (!view.goals.length) {
          <p class="muted">Nenhum objetivo ainda. Crie uma meta para acompanhar seu avanço.</p>
        } @else {
          <div class="list">
            @for (goal of view.goals; track goal.id) {
              <div class="catalog-goal-row">
                <div class="catalog-result-body">
                  <strong>{{ goal.title }}</strong>
                  <span class="muted small">{{ goal.scopeLabel }} · {{ goalLabel(goal.kind) }}</span>
                  <span class="progress" style="max-width:420px;margin-top:6px">
                    <span class="progress-fill" [style.width.%]="goal.percent"></span>
                  </span>
                </div>
                <div class="catalog-result-meta">
                  <strong>{{ goal.current }}/{{ goal.target }}</strong>
                  <p-tag [value]="goalStatus(goal)" [severity]="goalSeverity(goal)" />
                </div>
              </div>
            }
          </div>
        }
      </div>
    } @else {
      <p class="muted">Carregando métricas…</p>
    }
  `,
})
export class ProgressComponent implements OnDestroy {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  readonly data = signal<MetricsResponse | null>(null);

  /** Recalcula os gráficos quando o tema claro/escuro muda. */
  private readonly themeTick = signal(0);
  private readonly themeObserver?: MutationObserver;

  constructor() {
    this.load();
    if (typeof MutationObserver !== 'undefined') {
      this.themeObserver = new MutationObserver(() => this.themeTick.update((v) => v + 1));
      this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
  }

  ngOnDestroy() {
    this.themeObserver?.disconnect();
  }

  load() {
    this.api.get<MetricsResponse>('/catalog/metrics').subscribe({ next: (res) => this.data.set(res) });
  }

  doneGoals(): number {
    return (this.data()?.goals || []).filter((goal) => goal.done).length;
  }

  readonly categoryOptions = computed<EChartsCoreOption>(() => {
    this.themeTick();
    const view = this.data();
    const palette = chartPalette();
    const categories = view?.byCategory || [];
    return {
      tooltip: { trigger: 'axis', ...tooltipStyle() },
      grid: { left: 8, right: 44, top: 12, bottom: 8, containLabel: true },
      xAxis: {
        type: 'value',
        max: 100,
        axisLabel: { color: palette.muted, formatter: '{value}%' },
        splitLine: { lineStyle: { color: palette.splitLine } },
      },
      yAxis: {
        type: 'category',
        data: categories.map((category) => category.label),
        axisLabel: { color: palette.muted },
        axisLine: { lineStyle: { color: palette.axisLine } },
      },
      series: [
        {
          type: 'bar',
          data: categories.map((category) => category.percent),
          barWidth: 14,
          itemStyle: { color: palette.primary, borderRadius: [0, 6, 6, 0] },
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%',
            color: palette.muted,
            fontSize: 11,
          },
        },
      ],
    };
  });

  readonly recentOptions = computed<EChartsCoreOption>(() => {
    this.themeTick();
    const view = this.data();
    const palette = chartPalette();
    const recent = view?.recent || [];
    return {
      tooltip: { trigger: 'axis', ...tooltipStyle() },
      grid: { left: 8, right: 16, top: 12, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        data: recent.map((item) => `${item.date.slice(8, 10)}/${item.date.slice(5, 7)}`),
        axisLabel: { color: palette.muted, hideOverlap: true },
        axisLine: { lineStyle: { color: palette.axisLine } },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: palette.muted },
        splitLine: { lineStyle: { color: palette.splitLine } },
      },
      series: [
        {
          type: 'line',
          data: recent.map((item) => item.count),
          smooth: true,
          showSymbol: false,
          lineStyle: { color: palette.primary, width: 2 },
          areaStyle: { color: palette.areaTop },
          itemStyle: { color: palette.primary },
        },
      ],
    };
  });

  goalLabel(kind: string): string {
    if (kind === 'lessons') return 'aulas concluídas';
    if (kind === 'minutes') return 'minutos estudados';
    if (kind === 'course') return 'conclusão do curso';
    if (kind === 'streak') return 'sequência de dias';
    return kind;
  }

  goalStatus(goal: { done: boolean; overdue: boolean }): string {
    if (goal.done) return 'concluído';
    if (goal.overdue) return 'atrasado';
    return 'em andamento';
  }

  goalSeverity(goal: { done: boolean; overdue: boolean }): 'success' | 'danger' | 'warn' {
    if (goal.done) return 'success';
    if (goal.overdue) return 'danger';
    return 'warn';
  }

  openGoals() {
    this.router.navigate(['/app/goals']);
  }

  openCourse(categoryId: string, courseId: string) {
    this.router.navigate(['/app/catalog', categoryId, courseId]);
  }
}
