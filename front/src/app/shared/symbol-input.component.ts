import { Component, computed, input, model, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AutoCompleteCompleteEvent, AutoCompleteModule, AutoCompleteSelectEvent } from 'primeng/autocomplete';

/**
 * Seletor de ticker: autocomplete com seta (mostra a lista inteira), digitação
 * livre e seleção com clique ou Enter. Emite `submitted` quando o usuário
 * confirma — o pai decide carregar a análise. O × limpa o valor (sem emitir).
 */
@Component({
  selector: 'app-symbol-input',
  imports: [FormsModule, AutoCompleteModule],
  template: `
    <p-autocomplete
      styleClass="sym-ac"
      panelStyleClass="sym-panel"
      [ngModel]="value()"
      (ngModelChange)="onChange($event)"
      [suggestions]="filtered()"
      (completeMethod)="filter($event)"
      [dropdown]="true"
      [forceSelection]="false"
      [showClear]="true"
      optionLabel="symbol"
      [placeholder]="placeholder()"
      [inputStyle]="{ width: '180px' }"
      [inputId]="inputId()"
      ariaLabel="Ticker do ativo"
      emptyMessage="Nenhum resultado"
      (onSelect)="onSelect($event)"
      (onKeyUp)="onKeyUp($event)"
      (onHide)="emitSubmit()"
      appendTo="body"
    >
      <ng-template let-option pTemplate="item">
        <div class="sym-item" [class.sym-item-selected]="option.symbol === value()">
          <span class="sym-item-symbol">{{ option.symbol }}</span>
          @if (option.name) {
            <span class="sym-item-name">{{ option.name }}</span>
          }
        </div>
      </ng-template>
    </p-autocomplete>
  `,
})
export class SymbolInputComponent {
  readonly value = model<string>('');
  readonly options = input<Array<{ symbol: string; name?: string }>>([]);
  readonly placeholder = input('Ticker');
  readonly inputId = input<string>();
  readonly submitted = output<string>();

  readonly filtered = signal<Array<{ symbol: string; name?: string }>>([]);

  private lastEmitted = '';

  constructor() {
    // lista cheia antes de digitar (a seta abre com tudo)
    queueMicrotask(() => this.filtered.set(this.options()));
  }

  filter(event: AutoCompleteCompleteEvent) {
    const query = (event.query || '').toUpperCase().trim();
    const all = this.options();
    this.filtered.set(
      !query
        ? all
        : all.filter(
            (option) =>
              option.symbol.toUpperCase().includes(query) ||
              (option.name || '').toUpperCase().includes(query),
          ),
    );
  }

  /** Recebe texto digitado (string) ou sugestão clicada (objeto com optionLabel "symbol"). */
  onChange(raw: string | { symbol?: string } | object | null) {
    const text = typeof raw === 'string' ? raw : ((raw as { symbol?: string })?.symbol ?? '');
    const next = text.toUpperCase();
    this.value.set(next);
    // Ao limpar (×) o "último emitido" zera, para que o mesmo símbolo possa ser submetido de novo.
    if (!next) this.lastEmitted = '';
  }

  onSelect(event: AutoCompleteSelectEvent) {
    const option = event.value as { symbol: string } | string;
    const symbol = typeof option === 'string' ? option : option?.symbol;
    if (symbol) this.value.set(symbol.toUpperCase());
    this.emitSubmit();
  }

  onKeyUp(event: KeyboardEvent) {
    if (event.key === 'Enter') this.emitSubmit();
  }

  /** Evita disparar duas vezes seguidas pela mesma confirmação (Enter + hide). */
  emitSubmit() {
    const symbol = (this.value() || '').trim().toUpperCase();
    if (!symbol) return;
    if (symbol === this.lastEmitted) return;
    this.lastEmitted = symbol;
    this.submitted.emit(symbol);
  }
}
