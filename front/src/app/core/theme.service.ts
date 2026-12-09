import { Injectable, computed, effect, signal } from '@angular/core';

export type ThemeMode = 'auto' | 'dark' | 'light';

const STORAGE_KEY = 'compendium.theme';
/** Janela noturna do modo automático: escuro das 18h às 6h, claro no resto do dia. */
const NIGHT_START_HOUR = 18;
const NIGHT_END_HOUR = 6;
const META_DARK = '#070b12';
const META_LIGHT = '#f6f7f9';

function readStoredMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'dark' || raw === 'light' || raw === 'auto') return raw;
  } catch {
    // Sem localStorage: segue no automático.
  }
  return 'auto';
}

export function isNightHour(hour: number): boolean {
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
}

/**
 * Tema claro/escuro com modo automático por horário.
 * 'auto' (padrão) segue a janela noturna; 'dark'/'light' fixam a escolha manual.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly mode = signal<ThemeMode>(readStoredMode());
  private readonly tick = signal(0);

  /** Escuro efetivo: escolha manual ou horário local quando automático. */
  readonly dark = computed(() => {
    this.tick();
    const mode = this.mode();
    if (mode !== 'auto') return mode === 'dark';
    return isNightHour(new Date().getHours());
  });

  readonly modeLabel = computed(() => {
    switch (this.mode()) {
      case 'dark':
        return 'Escuro';
      case 'light':
        return 'Claro';
      default:
        return 'Automático';
    }
  });

  constructor() {
    // Reaplica (classe + meta theme-color) sempre que o modo ou a hora mudar.
    effect(() => this.applyTheme());
    // Reavalia o horário a cada minuto e ao voltar para a aba,
    // para virar a noite/dia com o app aberto.
    setInterval(() => this.tick.update((v) => v + 1), 60_000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.tick.update((v) => v + 1);
    });
  }

  /** Automático → Escuro → Claro → Automático… */
  cycleMode() {
    const next: ThemeMode =
      this.mode() === 'auto' ? 'dark' : this.mode() === 'dark' ? 'light' : 'auto';
    this.mode.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Sem localStorage: vale só para a sessão.
    }
    this.applyTheme();
  }

  private applyTheme() {
    const dark = this.dark();
    document.documentElement.classList.toggle('app-dark', dark);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? META_DARK : META_LIGHT);
  }
}
