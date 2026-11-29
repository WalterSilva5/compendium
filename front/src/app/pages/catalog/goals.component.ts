import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';
import { CategoriesResponse, Goal } from '../../core/catalog.types';

@Component({
  selector: 'app-goals',
  imports: [FormsModule, ButtonModule, CardModule, TagModule],
  template: `
    <div class="toolbar">
      <div>
        <h1 class="page-title" style="margin:0">Objetivos</h1>
        <p class="page-sub" style="margin:4px 0 0">
          Trace metas mensuráveis e acompanhe o progresso automaticamente.
        </p>
      </div>
      @if (editingId()) {
        <p-button label="Novo objetivo" icon="pi pi-plus" severity="secondary" [outlined]="true" (onClick)="resetForm()" />
      }
    </div>

    <p-card [header]="editingId() ? 'Editar objetivo' : 'Novo objetivo'">
      <div class="catalog-form-grid">
        <label class="catalog-field">
          <span>Título</span>
          <input class="input" [(ngModel)]="title" placeholder="Ex.: concluir a trilha de Python" />
        </label>
        <label class="catalog-field">
          <span>Tipo de meta</span>
          <select class="input" [(ngModel)]="kind">
            <option value="lessons">Aulas concluídas</option>
            <option value="minutes">Minutos estudados</option>
            <option value="course">Conclusão de curso (%)</option>
            <option value="streak">Sequência de dias</option>
          </select>
        </label>
        <label class="catalog-field">
          <span>Meta ({{ kind === 'course' ? '%' : kind === 'minutes' ? 'min' : 'unidades' }})</span>
          <input class="input" type="number" min="1" [(ngModel)]="target" />
        </label>
        <label class="catalog-field">
          <span>Prazo (opcional)</span>
          <input class="input" type="date" [(ngModel)]="deadline" />
        </label>
        <label class="catalog-field catalog-field-wide">
          <span>{{ kind === 'course' ? 'Curso' : 'Curso (opcional)' }}</span>
          <select class="input" [(ngModel)]="courseId">
            <option value="">Todo o acervo</option>
            @for (option of courseOptions(); track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </label>
      </div>
      @if (error()) {
        <div class="alert error">{{ error() }}</div>
      }
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <p-button
          [label]="editingId() ? 'Salvar alterações' : 'Criar objetivo'"
          icon="pi pi-check"
          [loading]="saving()"
          [disabled]="!title.trim() || target < 1 || (kind === 'course' && !courseId)"
          (onClick)="save()"
        />
        @if (editingId()) {
          <p-button label="Cancelar" severity="secondary" [text]="true" (onClick)="resetForm()" />
        }
      </div>
    </p-card>

    <div class="section">
      <div class="track-head">
        <h2>Seus objetivos</h2>
        <span class="muted small">{{ goals().length }} objetivo(s)</span>
      </div>
      @if (!goals().length) {
        <p class="muted">Nenhum objetivo criado ainda. Defina a primeira meta acima.</p>
      } @else {
        <div class="list">
          @for (goal of goals(); track goal.id) {
            <div class="catalog-goal-row">
              <div class="catalog-result-body">
                <strong>{{ goal.title }}</strong>
                <span class="muted small">
                  {{ goal.scopeLabel }} · {{ goalLabel(goal.kind) }} · meta {{ goal.target }}
                  @if (goal.deadline) {
                    · prazo {{ goal.deadline.slice(0, 10) }}
                  }
                </span>
                <span class="progress" style="max-width:460px;margin-top:8px">
                  <span class="progress-fill" [style.width.%]="goal.percent"></span>
                </span>
                <span class="muted small">{{ goal.current }}/{{ goal.target }} · {{ goal.percent }}%</span>
              </div>
              <div class="catalog-result-meta">
                <p-tag [value]="goalStatus(goal)" [severity]="goalSeverity(goal)" />
                @if (goal.daysLeft != null) {
                  <span class="muted small">{{ goal.daysLeft }} dia(s) restantes</span>
                }
                <div style="display:flex;gap:6px">
                  <p-button icon="pi pi-pencil" size="small" [text]="true" (onClick)="edit(goal)" ariaLabel="Editar" />
                  <p-button icon="pi pi-trash" size="small" severity="danger" [text]="true" (onClick)="remove(goal)" ariaLabel="Excluir" />
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class GoalsComponent {
  private readonly api = inject(ApiService);

  readonly goals = signal<Goal[]>([]);
  readonly categories = signal<CategoriesResponse | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);

  title = '';
  kind: 'lessons' | 'minutes' | 'course' | 'streak' = 'lessons';
  target = 5;
  courseId = '';
  deadline = '';

  readonly courseOptions = computed(() =>
    (this.categories()?.categories || []).flatMap((category) =>
      category.courses.map((course) => ({
        label: `${category.label} · ${course.label}`,
        value: `${category.id}/${course.id}`,
      })),
    ),
  );

  constructor() {
    this.loadGoals();
    this.api.get<CategoriesResponse>('/catalog/categories').subscribe({
      next: (res) => this.categories.set(res),
    });
  }

  loadGoals() {
    this.api.get<Goal[]>('/catalog/goals').subscribe({ next: (res) => this.goals.set(res) });
  }

  save() {
    const title = this.title.trim();
    if (!title || this.target < 1) {
      this.error.set('Informe um título e uma meta maior que zero.');
      return;
    }
    if (this.kind === 'course' && !this.courseId) {
      this.error.set('Escolha o curso do objetivo.');
      return;
    }
    this.error.set(null);
    this.saving.set(true);
    const payload: Record<string, unknown> = {
      title,
      kind: this.kind,
      target: Number(this.target),
    };
    if (this.courseId) payload['courseId'] = this.courseId;
    if (this.deadline) payload['deadline'] = this.deadline;

    const id = this.editingId();
    const request = id
      ? this.api.patch<Goal>(`/catalog/goals/${id}`, payload)
      : this.api.post<Goal>('/catalog/goals', payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.resetForm();
        this.loadGoals();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Não foi possível salvar o objetivo.');
      },
    });
  }

  edit(goal: Goal) {
    this.editingId.set(goal.id);
    this.title = goal.title;
    this.kind = (goal.kind as 'lessons' | 'minutes' | 'course' | 'streak') || 'lessons';
    this.target = goal.target;
    this.courseId = goal.courseId || '';
    this.deadline = goal.deadline ? goal.deadline.slice(0, 10) : '';
    this.error.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(goal: Goal) {
    if (!window.confirm(`Excluir o objetivo "${goal.title}"?`)) return;
    this.api.delete(`/catalog/goals/${goal.id}`).subscribe({ next: () => this.loadGoals() });
  }

  resetForm() {
    this.editingId.set(null);
    this.title = '';
    this.kind = 'lessons';
    this.target = 5;
    this.courseId = '';
    this.deadline = '';
    this.error.set(null);
  }

  goalLabel(kind: string): string {
    if (kind === 'lessons') return 'aulas concluídas';
    if (kind === 'minutes') return 'minutos estudados';
    if (kind === 'course') return 'conclusão do curso';
    if (kind === 'streak') return 'sequência de dias';
    return kind;
  }

  goalStatus(goal: Goal): string {
    if (goal.done) return 'concluído';
    if (goal.overdue) return 'atrasado';
    return 'em andamento';
  }

  goalSeverity(goal: Goal): 'success' | 'danger' | 'warn' {
    if (goal.done) return 'success';
    if (goal.overdue) return 'danger';
    return 'warn';
  }
}
