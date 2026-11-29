import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { MarkdownPipe } from './markdown.pipe';
import { MermaidDirective } from './mermaid.directive';

interface TutorMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-tutor-chat',
  imports: [FormsModule, MarkdownPipe, MermaidDirective],
  template: `
    <div class="tutor-chat">
      @if (!messages().length) {
        <p class="muted small" style="margin:0">
          Pergunte sobre esta aula, peça um resumo ou um mapa mental em Mermaid.
        </p>
      }

      @for (message of messages(); track $index) {
        <div class="tutor-msg" [class.user]="message.role === 'user'">
          <div class="tutor-role">{{ message.role === 'user' ? 'Você' : 'Tutor' }}</div>
          <div class="md" [innerHTML]="message.content | markdown" [appMermaid]="message.content"></div>
        </div>
      }

      @if (error()) {
        <div class="alert error">{{ error() }}</div>
      }
      @if (saved()) {
        <div class="alert ok">{{ saved() }}</div>
      }

      <div class="tutor-input">
        <input
          class="input"
          [(ngModel)]="question"
          (keyup.enter)="ask()"
          placeholder="Pergunte ao tutor…"
          aria-label="Pergunta ao tutor"
        />
        <button class="btn" (click)="ask()" [disabled]="sending() || !question.trim()">
          {{ sending() ? 'Pensando…' : 'Perguntar' }}
        </button>
        <button class="btn secondary" (click)="diagram()" [disabled]="sending()">
          Diagrama
        </button>
        @if (messages().length) {
          <button class="btn secondary" (click)="saveNote()" [disabled]="savingNote()">
            Salvar nota
          </button>
        }
      </div>
    </div>
  `,
})
export class TutorChatComponent {
  private readonly api = inject(ApiService);

  readonly lessonId = input<string | null>(null);
  readonly context = input<string>('');
  readonly title = input<string>('');

  readonly messages = signal<TutorMessage[]>([]);
  readonly sending = signal(false);
  readonly savingNote = signal(false);
  readonly error = signal<string | null>(null);
  readonly saved = signal<string | null>(null);

  question = '';

  ask() {
    const text = this.question.trim();
    if (!text || this.sending()) return;
    this.error.set(null);
    this.saved.set(null);
    const history = this.messages().slice(-8);
    this.messages.update((list) => [...list, { role: 'user', content: text }]);
    this.question = '';
    this.sending.set(true);
    this.api
      .post<{ answer: string }>('/tutor/chat', {
        question: text,
        lessonId: this.lessonId() || undefined,
        context: this.context() || undefined,
        history,
      })
      .subscribe({
        next: (result) => {
          this.sending.set(false);
          this.messages.update((list) => [
            ...list,
            { role: 'assistant', content: result.answer || 'Sem resposta.' },
          ]);
        },
        error: (err) => {
          this.sending.set(false);
          this.error.set(this.humanError(err));
        },
      });
  }

  diagram() {
    if (this.sending()) return;
    this.error.set(null);
    this.saved.set(null);
    const topic = this.question.trim() || this.title() || 'Conceitos da aula';
    this.messages.update((list) => [
      ...list,
      { role: 'user', content: `Gere um diagrama sobre: ${topic}` },
    ]);
    this.sending.set(true);
    this.api
      .post<{ code: string }>('/tutor/diagram', {
        topic,
        lessonId: this.lessonId() || undefined,
        context: this.context() || undefined,
      })
      .subscribe({
        next: (result) => {
          this.sending.set(false);
          const code = (result.code || '').trim() || 'flowchart TD\n  A[Sem conteúdo]';
          this.messages.update((list) => [
            ...list,
            { role: 'assistant', content: `\`\`\`mermaid\n${code}\n\`\`\`` },
          ]);
        },
        error: (err) => {
          this.sending.set(false);
          this.error.set(this.humanError(err));
        },
      });
  }

  saveNote() {
    const last = [...this.messages()].reverse().find((m) => m.role === 'assistant');
    if (!last || this.savingNote()) return;
    this.savingNote.set(true);
    const tags = ['tutor'];
    const lessonId = this.lessonId();
    if (lessonId) tags.push(`aula:${lessonId}`);
    this.api
      .post('/documents', {
        title: `Tutor — ${this.title() || 'Estudo'}`,
        body: last.content,
        tags: tags.join(', '),
      })
      .subscribe({
        next: () => {
          this.savingNote.set(false);
          this.saved.set('Resposta salva em Notas de estudo.');
        },
        error: (err) => {
          this.savingNote.set(false);
          this.error.set(this.humanError(err));
        },
      });
  }

  private humanError(err: unknown): string {
    const message = (err as { error?: { message?: string } })?.error?.message;
    if (message) {
      return `${message} — configure o provedor em Tutor IA.`;
    }
    return 'Não foi possível falar com o tutor agora.';
  }
}
