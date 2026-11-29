import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';
import { AnswerResponse, LessonResponse } from '../../core/catalog.types';
import { MarkdownPipe } from '../../shared/markdown.pipe';
import { MermaidDirective } from '../../shared/mermaid.directive';
import { TutorChatComponent } from '../../shared/tutor-chat.component';

@Component({
  selector: 'app-lesson',
  imports: [FormsModule, ButtonModule, CardModule, TagModule, MarkdownPipe, MermaidDirective, TutorChatComponent],
  template: `
    @if (lesson(); as current) {
      <p class="muted small" style="margin-bottom:6px">
        <a style="cursor:pointer" (click)="back()">Aprender</a>
        · {{ current.categoryLabel }} · {{ current.courseLabel }}
        @if (current.position) {
          · aula {{ current.position.index }}/{{ current.position.total }}
        }
      </p>

      <h1 class="page-title">{{ current.emoji }} {{ current.title }}</h1>
      <p class="page-sub">{{ current.summary }}</p>
      <div class="catalog-meta">
        <p-tag [value]="current.level" severity="secondary" />
        <span class="muted small">⏱ ~{{ current.minutes }} min</span>
        @if (current.progress.completedAt) {
          <p-tag value="concluída" severity="success" />
        } @else if (current.progress.correct) {
          <p-tag value="exercício ok" severity="info" />
        }
        @if (current.progress.attempts > 0) {
          <span class="muted small">{{ current.progress.attempts }} tentativa(s)</span>
        }
      </div>

      @if (current.objectives.length) {
        <p-card header="🎯 Ao terminar, você consegue" styleClass="mt-card">
          <ul class="catalog-list">
            @for (objective of current.objectives; track objective) {
              <li>{{ objective }}</li>
            }
          </ul>
        </p-card>
      }

      <article class="lesson-body md" [innerHTML]="current.body | markdown" [appMermaid]="current.body"></article>

      @if (current.exercise; as exercise) {
        <p-card header="📝 Exercício" styleClass="mt-card">
          <p style="margin:0 0 10px">{{ exercise.question }}</p>
          @if (exercise.choices?.length) {
            <div class="catalog-choices">
              @for (choice of exercise.choices; track choice) {
                <button
                  type="button"
                  class="catalog-choice"
                  [class.selected]="answer === choice"
                  (click)="answer = choice"
                >
                  {{ choice }}
                </button>
              }
            </div>
          }
          <div class="catalog-answer-row">
            <input
              class="input"
              [(ngModel)]="answer"
              [placeholder]="exercise.hint || 'Sua resposta'"
              (keyup.enter)="check()"
            />
            <p-button
              label="Corrigir"
              icon="pi pi-check"
              [loading]="checking()"
              [disabled]="!answer.trim()"
              (onClick)="check()"
            />
          </div>
          @if (!current.graded) {
            <p class="muted small" style="margin-top:8px">
              Exercício de análise: a correção é por comparação com a teoria desta aula.
            </p>
          }
          @if (feedback(); as result) {
            <div class="alert" [class.ok]="result.correct" [class.error]="!result.correct" style="margin-top:12px">
              <strong>{{ result.correct ? 'Correto!' : result.graded ? 'Quase — veja o gabarito:' : 'Resposta registrada.' }}</strong>
              @if (result.graded && result.expected !== '—') {
                {{ result.expected }}.
              }
              <div style="margin-top:4px">{{ result.explanation }}</div>
            </div>
          }
        </p-card>
      }

      <p-card header="Tutor IA" styleClass="mt-card">
        <app-tutor-chat
          [lessonId]="current.id"
          [context]="current.summary"
          [title]="current.title"
        />
      </p-card>

      <div class="catalog-actions">
        <p-button
          label="Concluir aula"
          icon="pi pi-check-circle"
          [loading]="completing()"
          (onClick)="complete()"
        />
        <p-button
          label="Salvar nota"
          icon="pi pi-bookmark"
          severity="secondary"
          [outlined]="true"
          [loading]="savingNote()"
          (onClick)="saveNote()"
        />
        @if (current.prevLesson) {
          <p-button
            label="← {{ current.prevLesson.title }}"
            severity="secondary"
            [outlined]="true"
            (onClick)="openLesson(current.prevLesson!.id)"
          />
        }
        @if (current.nextLesson) {
          <p-button
            label="{{ current.nextLesson.title }} →"
            severity="secondary"
            [outlined]="true"
            (onClick)="openLesson(current.nextLesson!.id)"
          />
        }
      </div>

      @if (noteMessage()) {
        <div class="alert" [class.ok]="noteOk()" [class.error]="!noteOk()">{{ noteMessage() }}</div>
      }

      @if (current.takeaways.length) {
        <p-card header="📌 Leve daqui" styleClass="mt-card">
          <ul class="catalog-list">
            @for (takeaway of current.takeaways; track takeaway) {
              <li>{{ takeaway }}</li>
            }
          </ul>
        </p-card>
      }

      @if (current.sources.length) {
        <p class="muted small" style="margin-top:12px">Fontes: {{ current.sources.join(' · ') }}.</p>
      }
    } @else {
      <p class="muted">Carregando aula…</p>
    }
  `,
})
export class LessonComponent {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly lesson = signal<LessonResponse | null>(null);
  readonly feedback = signal<AnswerResponse | null>(null);
  readonly checking = signal(false);
  readonly completing = signal(false);
  readonly savingNote = signal(false);
  readonly noteMessage = signal<string | null>(null);
  readonly noteOk = signal(true);
  answer = '';

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('lessonId') || '';
      this.feedback.set(null);
      this.answer = '';
      this.load(id);
    });
  }

  load(id: string) {
    this.lesson.set(null);
    if (!id) return;
    this.api.get<LessonResponse>(`/catalog/lessons/${encodeURIComponent(id)}`).subscribe({
      next: (res) => {
        this.lesson.set(res);
        window.scrollTo({ top: 0 });
      },
    });
  }

  check() {
    const current = this.lesson();
    if (!current || !this.answer.trim() || this.checking()) return;
    this.checking.set(true);
    this.api
      .post<AnswerResponse>(`/catalog/lessons/${current.id}/answer`, { value: this.answer })
      .subscribe({
        next: (res) => {
          this.checking.set(false);
          this.feedback.set(res);
          if (res.done) this.load(current.id);
        },
        error: () => this.checking.set(false),
      });
  }

  complete() {
    const current = this.lesson();
    if (!current || this.completing()) return;
    this.completing.set(true);
    this.api.post(`/catalog/lessons/${current.id}/complete`, {}).subscribe({
      next: () => {
        this.completing.set(false);
        this.load(current.id);
      },
      error: () => this.completing.set(false),
    });
  }

  saveNote() {
    const current = this.lesson();
    if (!current || this.savingNote()) return;
    this.savingNote.set(true);
    this.noteMessage.set(null);
    this.api
      .post('/documents', {
        title: current.title,
        body: `# ${current.title}\n\n${current.summary}\n\n${current.body}`,
        tags: `aula:${current.id}`,
      })
      .subscribe({
        next: () => {
          this.savingNote.set(false);
          this.noteOk.set(true);
          this.noteMessage.set('Aula salva em Notas de estudo.');
        },
        error: () => {
          this.savingNote.set(false);
          this.noteOk.set(false);
          this.noteMessage.set('Não foi possível salvar a nota.');
        },
      });
  }

  openLesson(id: string) {
    const current = this.lesson();
    if (!current) return;
    this.router.navigate(['/app/catalog', current.categoryId, current.courseId, id]);
  }

  back() {
    const current = this.lesson();
    if (current) this.router.navigate(['/app/catalog', current.categoryId, current.courseId]);
    else this.router.navigate(['/app/catalog']);
  }
}
