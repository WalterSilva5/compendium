import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';
import { BackupFile, BackupResult, BackupSettings } from '../../core/backup.types';

@Component({
  selector: 'app-backup',
  imports: [FormsModule, ButtonModule, CardModule, TagModule],
  template: `
    <h1 class="page-title">Backup</h1>
    <p class="page-sub">
      O tracking de estudos fica no SQLite local. Configure para onde o banco é copiado e com que
      frequência o backup automático roda.
    </p>

    @if (settings(); as view) {
      <div class="cards">
        <p-card header="Status">
          <div class="stat-value">
            <p-tag [value]="view.enabled ? 'ativo' : 'desativado'" [severity]="view.enabled ? 'success' : 'secondary'" />
          </div>
          <div class="stat-hint">
            {{ view.frequency === 'weekly' ? 'semanal' : 'diário' }} ·
            mantém {{ view.retention }} cópia(s)
          </div>
        </p-card>
        <p-card header="Último backup">
          <div class="stat-value" style="font-size:18px">{{ formatDate(view.lastAt) }}</div>
          <div class="stat-hint">{{ view.lastFile || 'nenhum backup ainda' }}</div>
        </p-card>
        <p-card header="Próximo">
          <div class="stat-value" style="font-size:18px">{{ formatDate(view.nextDueAt) }}</div>
          <div class="stat-hint">
            @if (view.due) {
              <p-tag value="pendente" severity="warn" />
            } @else {
              em dia
            }
          </div>
        </p-card>
        <p-card header="Banco local">
          <div class="stat-value" style="font-size:13px;word-break:break-all">{{ view.dbFile }}</div>
          <div class="stat-hint">SQLite do tracking</div>
        </p-card>
      </div>

      @if (view.lastError) {
        <div class="alert error" style="margin-top:16px">
          Último erro no backup: {{ view.lastError }}
        </div>
      }
    }

    <p-card header="Configuração" styleClass="mt-card">
      <div class="catalog-form-grid">
        <label class="catalog-field">
          <span>Backup automático</span>
          <label style="display:flex;align-items:center;gap:8px;font-weight:400">
            <input type="checkbox" [(ngModel)]="enabled" />
            {{ enabled ? 'ativado' : 'desativado' }}
          </label>
        </label>
        <label class="catalog-field catalog-field-wide">
          <span>Diretório de destino</span>
          <input
            class="input"
            [(ngModel)]="dir"
            placeholder="~/compendium-backups ou /mnt/disco/backups"
          />
        </label>
        <label class="catalog-field">
          <span>Frequência</span>
          <select class="input" [(ngModel)]="frequency">
            <option value="daily">Diário</option>
            <option value="weekly">Semanal</option>
          </select>
        </label>
        <label class="catalog-field">
          <span>Cópias mantidas</span>
          <input class="input" type="number" min="1" max="365" [(ngModel)]="retention" />
        </label>
      </div>

      @if (message()) {
        <div class="alert ok">{{ message() }}</div>
      }
      @if (error()) {
        <div class="alert error">{{ error() }}</div>
      }

      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <p-button label="Salvar configuração" icon="pi pi-save" [loading]="saving()" (onClick)="save()" />
        <p-button
          label="Fazer backup agora"
          icon="pi pi-download"
          severity="secondary"
          [outlined]="true"
          [loading]="running()"
          (onClick)="runNow()"
        />
        <p-button label="Atualizar" icon="pi pi-refresh" [text]="true" (onClick)="load()" />
      </div>
    </p-card>

    <p-card header="Backups no destino" styleClass="mt-card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Arquivo</th>
              <th>Tamanho</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            @for (file of files(); track file.path) {
              <tr>
                <td><code>{{ file.name }}</code></td>
                <td>{{ formatSize(file.size) }}</td>
                <td>{{ formatDate(file.modifiedAt) }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="3" class="muted">Nenhum backup encontrado no diretório configurado.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="muted small" style="margin:10px 0 0">
        O backup é um snapshot consistente do SQLite (VACUUM INTO) e inclui aulas concluídas,
        tentativas e objetivos. Para restaurar, pare a API e use
        <code>./scripts/restore.sh &lt;arquivo&gt;</code>.
      </p>
    </p-card>
  `,
})
export class BackupComponent {
  private readonly api = inject(ApiService);

  readonly settings = signal<BackupSettings | null>(null);
  readonly files = signal<BackupFile[]>([]);
  readonly saving = signal(false);
  readonly running = signal(false);
  readonly message = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  enabled = true;
  dir = '';
  frequency: 'daily' | 'weekly' = 'daily';
  retention = 7;

  constructor() {
    this.load();
  }

  load() {
    this.api.get<BackupSettings>('/backup/settings').subscribe({
      next: (res) => {
        this.settings.set(res);
        this.enabled = res.enabled;
        this.dir = res.dir;
        this.frequency = res.frequency;
        this.retention = res.retention;
      },
      error: (err) => this.error.set(err?.error?.message || 'Não foi possível carregar a configuração.'),
    });
    this.api.get<BackupFile[]>('/backup/files').subscribe({
      next: (res) => this.files.set(res),
    });
  }

  save() {
    this.saving.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api
      .put<BackupSettings>('/backup/settings', {
        enabled: this.enabled,
        dir: this.dir,
        frequency: this.frequency,
        retention: Number(this.retention),
      })
      .subscribe({
        next: (res) => {
          this.saving.set(false);
          this.settings.set(res);
          this.message.set('Configuração salva.');
          this.load();
        },
        error: (err) => {
          this.saving.set(false);
          this.error.set(err?.error?.message || 'Não foi possível salvar a configuração.');
        },
      });
  }

  runNow() {
    this.running.set(true);
    this.message.set(null);
    this.error.set(null);
    this.api.post<BackupResult>('/backup/run', {}).subscribe({
      next: (res) => {
        this.running.set(false);
        this.message.set(
          res.ok
            ? `Backup criado: ${res.file} (${this.formatSize(res.size || 0)})`
            : `Backup não executado: ${res.reason || '—'}`,
        );
        this.load();
      },
      error: (err) => {
        this.running.set(false);
        this.error.set(err?.error?.message || 'Falha ao executar o backup.');
      },
    });
  }

  formatSize(bytes: number): string {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  formatDate(value: string | null): string {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleString('pt-BR');
    } catch {
      return value;
    }
  }
}
