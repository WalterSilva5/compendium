import { SlicePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { TreeResponse } from '../../core/catalog.types';
import { MarkdownPipe } from '../../shared/markdown.pipe';
import { MermaidDirective } from '../../shared/mermaid.directive';

interface Note {
  id: string;
  title: string;
  body: string;
  tags?: string | null;
  updatedAt: string;
}

interface ObsidianStatus {
  vault: string;
  subdir: string;
  lastSync: string | null;
  lastError: string | null;
  configured: boolean;
  notes: number;
  dir: string | null;
}

interface LessonOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-study-notes',
  imports: [FormsModule, SlicePipe, MarkdownPipe, MermaidDirective],
  template: `
    <h1 class="page-title">Notas de estudo</h1>
    <p class="page-sub">
      Escreva em Markdown, insira diagramas Mermaid, gere resumos com IA e exporte tudo para o
      seu vault do Obsidian.
    </p>

    <div class="grid-2">
      <section class="card">
        <h3>{{ editingId() ? 'Editar nota' : 'Nova nota' }}</h3>

        <div class="field">
          <label>Título</label>
          <input class="input" [(ngModel)]="form.title" placeholder="Ex.: Mapa mental de renda fixa" />
        </div>

        <div class="field">
          <label>Aula vinculada (opcional)</label>
          <select class="input" [(ngModel)]="form.lessonId">
            <option value="">— sem vínculo —</option>
            @for (option of lessonOptions(); track option.value) {
              <option [value]="option.value">{{ option.label }}</option>
            }
          </select>
        </div>

        <div class="field">
          <label>Tags</label>
          <input class="input" [(ngModel)]="form.tags" placeholder="resumo, revisão, prova" />
        </div>

        <div class="field">
          <label>Conteúdo (Markdown)</label>
          <textarea
            class="input"
            rows="12"
            [(ngModel)]="form.body"
            placeholder="Escreva sua nota… use um bloco mermaid para diagramas."
          ></textarea>
        </div>

        <div class="notes-actions">
          <button class="btn" (click)="save()" [disabled]="saving()">
            {{ saving() ? 'Salvando…' : 'Salvar nota' }}
          </button>
          <button class="btn secondary" (click)="newNote()">Nova</button>
          <button class="btn secondary" (click)="insertDiagram()">Inserir diagrama</button>
          <button class="btn secondary" (click)="summarize()" [disabled]="aiBusy()">
            {{ aiBusy() ? 'Gerando…' : 'Resumir com IA' }}
          </button>
          <button class="btn secondary" (click)="generateDiagram()" [disabled]="aiBusy()">
            Diagrama com IA
          </button>
          <button class="btn secondary" (click)="preview.set(!preview())">
            {{ preview() ? 'Editar' : 'Prévia' }}
          </button>
          @if (editingId()) {
            <button class="btn secondary" (click)="removeCurrent()">Excluir</button>
          }
        </div>

        @if (message()) {
          <div class="alert ok">{{ message() }}</div>
        }
        @if (error()) {
          <div class="alert error">{{ error() }}</div>
        }

        @if (preview()) {
          <div class="study-note-preview md" [innerHTML]="form.body | markdown" [appMermaid]="form.body"></div>
        }
      </section>

      <section class="card">
        <h3>Suas notas</h3>
        <div class="study-notes-list">
          @for (note of notes(); track note.id) {
            <button
              type="button"
              class="note-row"
              [class.active]="note.id === editingId()"
              (click)="edit(note)"
            >
              <strong>{{ note.title }}</strong>
              <span class="muted small">{{ note.tags || 'sem tags' }} · {{ note.updatedAt | slice: 0:10 }}</span>
            </button>
          } @empty {
            <p class="muted small">Nenhuma nota ainda. Crie a primeira ao lado.</p>
          }
        </div>

        <hr style="border:0;border-top:1px solid var(--border);margin:18px 0" />

        <h3>Obsidian</h3>
        <p class="muted small" style="margin-top:0">
          Exporta suas notas para uma subpasta do vault. Arquivos sem o marcador
          <code>compendium: true</code> nunca são sobrescritos.
        </p>
        <div class="field">
          <label>Vault</label>
          <input class="input" [(ngModel)]="vault" placeholder="~/Obsidian/MeuVault" />
        </div>
        <div class="field">
          <label>Subpasta</label>
          <input class="input" [(ngModel)]="subdir" placeholder="Compendium" />
        </div>
        <div class="notes-actions">
          <button class="btn secondary" (click)="saveObsidian()" [disabled]="obsidianBusy()">Salvar</button>
          <button class="btn" (click)="syncObsidian()" [disabled]="obsidianBusy()">
            {{ obsidianBusy() ? 'Sincronizando…' : 'Sincronizar agora' }}
          </button>
        </div>
        @if (obsidian(); as obs) {
          <p class="muted small" style="margin:10px 0 0">
            {{ obs.configured ? 'configurado' : 'não configurado' }}
            @if (obs.notes) { · {{ obs.notes }} nota(s) no banco }
            @if (obs.lastSync) { · último sync {{ obs.lastSync | slice: 0:16 }} }
          </p>
          @if (obs.dir) {
            <p class="muted small" style="margin:2px 0 0"><code>{{ obs.dir }}</code></p>
          }
          @if (obs.lastError) {
            <div class="alert error" style="margin-top:8px">{{ obs.lastError }}</div>
          }
        }
      </section>
    </div>
  `,
})
export class StudyNotesComponent {
  private readonly api = inject(ApiService);

  readonly notes = signal<Note[]>([]);
  readonly tree = signal<TreeResponse | null>(null);
  readonly obsidian = signal<ObsidianStatus | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly preview = signal(false);
  readonly saving = signal(false);
  readonly aiBusy = signal(false);
  readonly obsidianBusy = signal(false);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  form = { title: '', body: '', tags: '', lessonId: '' };
  vault = '';
  subdir = 'Compendium';

  readonly lessonOptions = computed<LessonOption[]>(() => {
    const tree = this.tree();
    if (!tree) return [];
    return tree.categories.flatMap((category) =>
      category.courses.flatMap((course) =>
        course.lessons.map((lesson) => ({
          label: `${category.label} · ${course.label} · ${lesson.title}`,
          value: lesson.id,
        })),
      ),
    );
  });

  constructor() {
    this.loadNotes();
    this.api.get<ObsidianStatus>('/obsidian/status').subscribe({
      next: (status) => {
        this.obsidian.set(status);
        this.vault = status.vault;
        this.subdir = status.subdir || 'Compendium';
      },
    });
    this.api.get<TreeResponse>('/catalog/tree').subscribe({ next: (tree) => this.tree.set(tree) });
  }

  loadNotes() {
    this.api.get<Note[]>('/documents').subscribe({ next: (notes) => this.notes.set(notes) });
  }

  newNote() {
    this.editingId.set(null);
    this.form = { title: '', body: '', tags: '', lessonId: '' };
    this.preview.set(false);
    this.message.set(null);
    this.error.set(null);
  }

  edit(note: Note) {
    this.editingId.set(note.id);
    const lesson = /(?:^|,\s*)aula:([A-Za-z0-9_-]+)/.exec(note.tags || '');
    const tags = (note.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag && !tag.startsWith('aula:'))
      .join(', ');
    this.form = { title: note.title, body: note.body, tags, lessonId: lesson?.[1] || '' };
    this.preview.set(false);
    this.message.set(null);
    this.error.set(null);
  }

  save() {
    const title = this.form.title.trim();
    const body = this.form.body.trim();
    if (!title || !body) {
      this.error.set('Informe título e conteúdo.');
      return;
    }
    const tags = this.form.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag && !tag.startsWith('aula:'));
    if (this.form.lessonId) tags.push(`aula:${this.form.lessonId}`);
    const payload = { title, body, tags: tags.join(', ') };
    this.saving.set(true);
    this.message.set(null);
    this.error.set(null);
    const id = this.editingId();
    const request = id
      ? this.api.patch<Note>(`/documents/${id}`, payload)
      : this.api.post<Note>('/documents', payload);
    request.subscribe({
      next: (note) => {
        this.saving.set(false);
        this.editingId.set(note.id);
        this.message.set('Nota salva.');
        this.loadNotes();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Não foi possível salvar a nota.');
      },
    });
  }

  removeCurrent() {
    const id = this.editingId();
    if (!id || !window.confirm('Excluir esta nota?')) return;
    this.api.delete(`/documents/${id}`).subscribe({
      next: () => {
        this.newNote();
        this.loadNotes();
      },
    });
  }

  insertDiagram() {
    const template = '\n\n```mermaid\nflowchart TD\n  A[Conceito] --> B[Exemplo]\n  B --> C[Revisão]\n```\n';
    this.form.body = `${this.form.body}${template}`;
    this.preview.set(true);
  }

  summarize() {
    const body = this.form.body.trim();
    if (!body) {
      this.error.set('Escreva alguma coisa antes de pedir o resumo.');
      return;
    }
    this.aiBusy.set(true);
    this.error.set(null);
    this.api
      .post<{ answer: string }>('/tutor/chat', {
        question: 'Resuma esta nota em tópicos e destaque o que devo revisar.',
        context: `${this.form.title}\n\n${body}`,
      })
      .subscribe({
        next: (result) => {
          this.aiBusy.set(false);
          this.form.body = `${body}\n\n## Resumo (IA)\n\n${result.answer}`;
          this.preview.set(true);
        },
        error: (err) => {
          this.aiBusy.set(false);
          this.error.set(err?.error?.message || 'Falha ao gerar o resumo. Configure a IA em Tutor IA.');
        },
      });
  }

  generateDiagram() {
    const body = this.form.body.trim();
    this.aiBusy.set(true);
    this.error.set(null);
    this.api
      .post<{ code: string }>('/tutor/diagram', {
        topic: this.form.title || 'Conceitos da nota',
        context: body,
      })
      .subscribe({
        next: (result) => {
          this.aiBusy.set(false);
          const code = (result.code || '').trim() || 'flowchart TD\n  A[Sem conteúdo]';
          this.form.body = `${body}\n\n## Diagrama (IA)\n\n\`\`\`mermaid\n${code}\n\`\`\``;
          this.preview.set(true);
        },
        error: (err) => {
          this.aiBusy.set(false);
          this.error.set(err?.error?.message || 'Falha ao gerar o diagrama. Configure a IA em Tutor IA.');
        },
      });
  }

  saveObsidian() {
    this.obsidianBusy.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api
      .put<ObsidianStatus>('/obsidian/settings', { vault: this.vault, subdir: this.subdir })
      .subscribe({
        next: (status) => {
          this.obsidianBusy.set(false);
          this.obsidian.set(status);
          this.message.set('Configuração do Obsidian salva.');
        },
        error: (err) => {
          this.obsidianBusy.set(false);
          this.error.set(err?.error?.message || 'Não foi possível salvar o vault.');
        },
      });
  }

  syncObsidian() {
    this.obsidianBusy.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api
      .post<{ written: number; skipped: number }>('/obsidian/sync', {})
      .subscribe({
        next: (result) => {
          this.obsidianBusy.set(false);
          this.message.set(
            `Obsidian: ${result.written} nota(s) exportada(s), ${result.skipped} preservada(s).`,
          );
          this.api.get<ObsidianStatus>('/obsidian/status').subscribe({
            next: (status) => this.obsidian.set(status),
          });
        },
        error: (err) => {
          this.obsidianBusy.set(false);
          this.error.set(err?.error?.message || 'Falha ao sincronizar com o Obsidian.');
        },
      });
  }
}
