import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { TreeResponse } from '../../core/catalog.types';
import { TutorChatComponent } from '../../shared/tutor-chat.component';

interface ProviderInfo {
  id: string;
  name: string;
  kind: string;
  configured: boolean;
  model: string;
  baseUrl: string;
  docs?: string;
}

@Component({
  selector: 'app-tutor',
  imports: [FormsModule, TutorChatComponent],
  template: `
    <h1 class="page-title">Tutor IA</h1>
    <p class="page-sub">
      Um tutor que conhece o acervo: pergunte sobre uma aula, peça resumos e mapas mentais
      (Mermaid), e salve as respostas como notas de estudo.
    </p>

    <div class="grid-2">
      <section class="card">
        <h3>Aula de contexto (opcional)</h3>
        <select class="input" [(ngModel)]="selectedLesson">
          <option value="">Pergunta livre (sem aula)</option>
          @for (option of lessonOptions(); track option.value) {
            <option [value]="option.value">{{ option.label }}</option>
          }
        </select>
        @if (selectedTitle()) {
          <p class="muted small" style="margin:8px 0 0">Contexto: {{ selectedTitle() }}</p>
        }

        <div style="margin-top:14px">
          <app-tutor-chat
            [lessonId]="selectedLesson || null"
            [title]="selectedTitle()"
          />
        </div>
      </section>

      <section class="card">
        <h3>Provedor de IA</h3>
        <p class="muted small" style="margin-top:0">
          A chave é criptografada e fica no SQLite local. Sem provedor configurado, o tutor não
          responde.
        </p>

        <div class="field">
          <label>Provedor</label>
          <select class="input" [(ngModel)]="providerId" (ngModelChange)="onProviderChange()">
            @for (provider of providers(); track provider.id) {
              <option [value]="provider.id">
                {{ provider.name }}{{ provider.configured ? ' ✓' : '' }}
              </option>
            }
          </select>
        </div>

        <div class="field">
          <label>API key {{ selectedProvider()?.configured ? '(deixe vazio para manter)' : '' }}</label>
          <input class="input" type="password" [(ngModel)]="apiKey" placeholder="sk-…" autocomplete="off" />
        </div>

        <div class="field">
          <label>Modelo</label>
          <input class="input" [(ngModel)]="model" placeholder="ex.: deepseek-v4-pro" />
        </div>

        <div class="field">
          <label>Base URL (opcional)</label>
          <input class="input" [(ngModel)]="baseUrl" placeholder="https://…/v1" />
        </div>

        <div class="notes-actions">
          <button class="btn" (click)="saveProvider()" [disabled]="savingProvider()">
            {{ savingProvider() ? 'Salvando…' : 'Salvar provedor' }}
          </button>
          <button class="btn secondary" (click)="testProvider()" [disabled]="testing()">
            {{ testing() ? 'Testando…' : 'Testar conexão' }}
          </button>
        </div>

        @if (message()) {
          <div class="alert ok">{{ message() }}</div>
        }
        @if (error()) {
          <div class="alert error">{{ error() }}</div>
        }
      </section>
    </div>
  `,
})
export class TutorComponent {
  private readonly api = inject(ApiService);

  readonly tree = signal<TreeResponse | null>(null);
  readonly providers = signal<ProviderInfo[]>([]);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly savingProvider = signal(false);
  readonly testing = signal(false);

  selectedLesson = '';
  providerId = 'opencode';
  apiKey = '';
  model = '';
  baseUrl = '';

  readonly lessonOptions = computed(() => {
    const tree = this.tree();
    if (!tree) return [];
    return tree.categories.flatMap((category) =>
      category.courses.flatMap((course) =>
        course.lessons.map((lesson) => ({
          label: `${category.label} · ${course.label} · ${lesson.title}`,
          value: lesson.id,
          title: lesson.title,
        })),
      ),
    );
  });

  selectedTitle(): string {
    return this.lessonOptions().find((option) => option.value === this.selectedLesson)?.title || '';
  }

  selectedProvider(): ProviderInfo | undefined {
    return this.providers().find((provider) => provider.id === this.providerId);
  }

  constructor() {
    this.api.get<TreeResponse>('/catalog/tree').subscribe({ next: (tree) => this.tree.set(tree) });
    this.loadProviders();
  }

  loadProviders() {
    this.api.get<ProviderInfo[]>('/ai/providers').subscribe({
      next: (providers) => {
        this.providers.set(providers);
        const selected = providers.find((provider) => provider.id === this.providerId) || providers[0];
        if (selected) {
          this.providerId = selected.id;
          this.model = selected.model || '';
          this.baseUrl = selected.baseUrl || '';
        }
      },
      error: () => this.error.set('Não foi possível carregar os provedores de IA.'),
    });
  }

  onProviderChange() {
    const provider = this.selectedProvider();
    this.model = provider?.model || '';
    this.baseUrl = provider?.baseUrl || '';
    this.apiKey = '';
    this.message.set(null);
    this.error.set(null);
  }

  saveProvider() {
    if (!this.providerId) return;
    this.savingProvider.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api
      .post(`/ai/providers/${this.providerId}/credential`, {
        apiKey: this.apiKey.trim() || undefined,
        model: this.model.trim() || undefined,
        baseUrl: this.baseUrl.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.savingProvider.set(false);
          this.apiKey = '';
          this.message.set('Provedor salvo. O tutor já pode responder.');
          this.loadProviders();
        },
        error: (err) => {
          this.savingProvider.set(false);
          this.error.set(err?.error?.message || 'Não foi possível salvar o provedor.');
        },
      });
  }

  testProvider() {
    if (!this.providerId) return;
    this.testing.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api.post<{ ok?: boolean; message?: string; model?: string }>(
      `/ai/providers/${this.providerId}/test`,
      {},
    ).subscribe({
      next: (result) => {
        this.testing.set(false);
        this.message.set(
          result?.ok === false
            ? `Falha: ${result?.message || 'sem resposta'}`
            : `Conexão ok${result?.model ? ` (${result.model})` : ''}.`,
        );
      },
      error: (err) => {
        this.testing.set(false);
        this.error.set(err?.error?.message || 'Falha ao testar o provedor.');
      },
    });
  }
}
