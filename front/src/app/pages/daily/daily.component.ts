import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ApiService } from '../../core/api.service';

interface PanoramaRow {
  symbol: string;
  currency?: string;
  price?: number;
  day1Pct?: number | null;
  month1Pct?: number | null;
  unavailable?: boolean;
}

interface Opportunity {
  source: string;
  symbol: string;
  setup?: string;
  signal?: string;
  score?: number | null;
  winRate10?: number | null;
  ratio?: number | null;
}

interface Risks {
  positionsCount: number;
  totalValue: number;
  topSymbol: string;
  topWeightPct: number;
  stressPct: number;
  stressLossBrl: number;
  mostImpacted: Array<{ symbol: string; weightPct: number; lossAt30Pct: number }>;
  correlatedPair: { a: string; b: string; r: number } | null;
}

interface Cash {
  investable: number;
  monthlySurplus: number;
  runwayMonths: number | null;
  hasPortfolio: boolean;
}

interface PlanItem {
  kind: string;
  priority: 'alta' | 'media' | 'baixa';
  title: string;
  detail: string;
  url: string;
}

interface DailyDesk {
  generatedAt: string;
  panorama: PanoramaRow[];
  opportunities: Opportunity[];
  risks: Risks | null;
  cash: Cash;
  macro: { selic: number | null; ipcaAnnual: number | null };
  plan: PlanItem[];
  note: string;
  cached?: boolean;
}

@Component({
  selector: 'app-daily',
  imports: [CommonModule, RouterLink, CardModule, ButtonModule, TagModule],
  template: `
    <h1 class="page-title">Rotina diária</h1>
    <p class="page-sub">
      O desk do dia em uma tela: panorama, oportunidades pela régua do app, riscos da carteira,
      caixa e um <strong>plano acionável</strong>. Dias úteis 8h10 o agente gera sozinho e notifica.
    </p>

    <div class="toolbar" style="margin-bottom:14px">
      <div class="group">
        <p-button
          [label]="loading() ? 'Compondo…' : 'Atualizar agora'"
          [loading]="loading()"
          (onClick)="load(true)"
        />
        <span class="muted small">
          gerado {{ desk()?.generatedAt | date: 'dd/MM HH:mm' }}
          @if (desk()?.cached) { · em cache do dia }
        </span>
      </div>
    </div>

    @if (error(); as e) {
      <div class="alert error">{{ e }}</div>
    }

    @if (desk(); as d) {
      <h2 class="section-title">🌐 Panorama</h2>
      <div class="cards" style="margin-bottom:16px">
        @for (row of d.panorama; track row.symbol) {
          <p-card>
            <div class="stat-label">{{ row.symbol }}</div>
            @if (row.unavailable) {
              <div class="stat-value muted">—</div>
            } @else {
              <div class="stat-value">{{ money(row.price || 0, row.currency || 'BRL') }}</div>
              <div class="stat-hint">
                <span [style.color]="(row.day1Pct ?? 0) >= 0 ? 'var(--success)' : 'var(--danger)'">
                  dia {{ (row.day1Pct ?? 0) >= 0 ? '+' : '' }}{{ row.day1Pct }}%
                </span>
                · mês {{ (row.month1Pct ?? 0) >= 0 ? '+' : '' }}{{ row.month1Pct }}%
              </div>
            }
          </p-card>
        }
      </div>

      <h2 class="section-title">🎯 Oportunidades do dia</h2>
      @if (d.opportunities.length) {
        <div class="cards" style="margin-bottom:16px">
          @for (opportunity of d.opportunities; track $index) {
            <p-card>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <h3 style="margin:0">{{ opportunity.symbol }}</h3>
                @if (opportunity.ratio != null) {
                  <p-tag
                    [value]="'G/R ' + opportunity.ratio.toFixed(2) + ':1'"
                    [severity]="opportunity.ratio >= 1.5 ? 'success' : 'secondary'"
                  />
                }
              </div>
              <p class="muted small" style="margin:6px 0 0">{{ opportunity.setup || opportunity.signal }}</p>
              <div class="muted small" style="margin-top:4px">
                {{ opportunity.source }}
                @if (opportunity.score != null) { · nota {{ opportunity.score }}/100 }
                @if (opportunity.winRate10 != null) { · padrão {{ opportunity.winRate10 }}% (10p) }
              </div>
              <p-button
                label="Abrir no Tracking"
                size="small"
                severity="secondary"
                [outlined]="true"
                styleClass="mt-2"
                routerLink="/app/tracking"
                [queryParams]="{ symbol: opportunity.symbol }"
              />
            </p-card>
          }
        </div>
      } @else {
        <p class="muted small" style="margin-bottom:16px">Sem papéis com sinal pela régua do app hoje.</p>
      }

      <h2 class="section-title">🧨 Riscos da carteira</h2>
      @if (d.risks; as r) {
        <div class="cards" style="margin-bottom:16px">
          <p-card>
            <div class="stat-label">Concentração máxima</div>
            <div class="stat-value">{{ r.topWeightPct }}%</div>
            <div class="stat-hint">
              {{ r.topSymbol }} · carteira {{ money(r.totalValue, 'BRL') }} · teto saudável 20–25%
            </div>
          </p-card>
          <p-card>
            <div class="stat-label">Estresse −{{ r.stressPct }}%</div>
            <div class="stat-value" style="color:var(--danger)">−{{ money(r.stressLossBrl, 'BRL') }}</div>
            <div class="stat-hint">
              @for (hit of r.mostImpacted.slice(0, 3); track hit.symbol) {
                {{ hit.symbol }} −{{ money(hit.lossAt30Pct, 'BRL') }} ({{ hit.weightPct }}%)
              }
            </div>
          </p-card>
          <p-card>
            <div class="stat-label">Correlação dominante</div>
            @if (r.correlatedPair; as pair) {
              <div class="stat-value">{{ pair.a }} × {{ pair.b }}</div>
              <div class="stat-hint">r = {{ pair.r.toFixed(2) }} — {{ pair.r >= 0.7 ? 'mesma tese com dois nomes' : 'diversificação aceitável' }}</div>
            } @else {
              <div class="stat-value muted">—</div>
              <div class="stat-hint">sem par forte entre as maiores posições</div>
            }
          </p-card>
        </div>
      } @else {
        <p class="muted small" style="margin-bottom:16px">Sem carteira cadastrada — o risco não pode ser medido.</p>
      }

      <h2 class="section-title">💰 Caixa</h2>
      <div class="cards" style="margin-bottom:16px">
        <p-card>
          <div class="stat-label">Disponível para investir</div>
          <div class="stat-value">{{ money(d.cash.investable, 'BRL') }}</div>
          <div class="stat-hint">reserva fora desta conta</div>
        </p-card>
        <p-card>
          <div class="stat-label">Excedente mensal</div>
          <div class="stat-value" [style.color]="d.cash.monthlySurplus >= 0 ? 'var(--success)' : 'var(--danger)'">
            {{ money(d.cash.monthlySurplus, 'BRL') }}
          </div>
          <div class="stat-hint">média dos últimos 3 meses</div>
        </p-card>
        <p-card>
          <div class="stat-label">Runway</div>
          <div class="stat-value">
            @if (d.cash.runwayMonths != null) { {{ d.cash.runwayMonths }} meses } @else { — }
          </div>
          <div class="stat-hint">padrão: 6–12 meses antes de risco</div>
        </p-card>
      </div>

      <h2 class="section-title">📋 Plano do dia</h2>
      <p-card>
        <div class="daily-plan">
          @for (item of d.plan; track $index) {
            <div class="daily-plan-item">
              <p-tag
                [value]="item.priority"
                [severity]="item.priority === 'alta' ? 'danger' : item.priority === 'media' ? 'warn' : 'secondary'"
              />
              <div style="flex:1;min-width:0">
                <div class="daily-plan-title">{{ item.title }}</div>
                <div class="muted small">{{ item.detail }}</div>
              </div>
              <p-button
                label="Abrir"
                size="small"
                severity="secondary"
                [text]="true"
                routerLink="{{ item.url }}"
              />
            </div>
          }
        </div>
        <p class="disclaimer" style="margin-top:10px">{{ d.note }}</p>
      </p-card>
    }
  `,
  styles: [
    `
      .section-title { font-size: 17px; margin: 18px 0 8px; }
      .daily-plan { display: flex; flex-direction: column; gap: 10px; }
      .daily-plan-item {
        display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px;
        border: 1px solid var(--border); border-radius: 10px;
      }
      .daily-plan-title { font-weight: 600; margin-bottom: 2px; }
    `,
  ],
})
export class DailyComponent {
  private readonly api = inject(ApiService);

  readonly desk = signal<DailyDesk | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  load(force = false) {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .get<DailyDesk>(force ? '/daily?refresh=1' : '/daily')
      .subscribe({
        next: (desk) => {
          this.desk.set(desk);
          this.loading.set(false);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set(
            (err?.error?.message as string) || 'Falha ao compor a rotina (provedor de cotações). Tente de novo.',
          );
        },
      });
  }

  money(value: number, currency: string): string {
    try {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: currency || 'BRL',
        maximumFractionDigits: 0,
      }).format(value || 0);
    } catch {
      return `${currency} ${(value || 0).toFixed(0)}`;
    }
  }
}
