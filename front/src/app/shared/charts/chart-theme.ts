/**
 * Paleta e utilidades visuais compartilhadas pelos gráficos ECharts.
 *
 * O tema escuro é detectado pela classe .app-dark (html/body) no momento em
 * que as opções do gráfico são recomputadas — trocar de série/período/intervalo
 * reavalia as cores; a classe em si não é um signal Angular.
 */

export interface ChartPalette {
  /** Tema escuro ativo. */
  dark: boolean;
  /** Texto principal (títulos, legendas). */
  text: string;
  /** Texto secundário (eixos, labels de apoio). */
  muted: string;
  /** Linhas de eixo. */
  axisLine: string;
  /** Grid de fundo suave (rgba para não competir com os dados). */
  splitLine: string;
  /** Cor de destaque da série principal. */
  primary: string;
  /** Gradiente de área (topo/fundo) para séries de valor em modo linha. */
  areaTop: string;
  areaBottom: string;
}

const PT_BR = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PT_BR_COMPACT = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

/** Números no padrão pt-BR (12.345,67) — tooltips, labels de markLine e eixos. */
export function fmtNum(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? '—' : PT_BR.format(value);
}

/** Eixos: compacto acima de 100k para o label não estourar a margem. */
export function fmtAxis(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return Math.abs(value) >= 100000 ? PT_BR_COMPACT.format(value) : PT_BR.format(value);
}

/** Detecta o tema escuro da aplicação (classe .app-dark no html ou no body). */
export function isDarkTheme(): boolean {
  return (
    document.documentElement.classList.contains('app-dark') ||
    document.body.classList.contains('app-dark')
  );
}

/** Paleta conforme o tema ativo (textos fixos #334155 claro / #cbd5e1 escuro). */
export function chartPalette(): ChartPalette {
  if (isDarkTheme()) {
    return {
      dark: true,
      text: '#cbd5e1',
      muted: '#93a1b8',
      axisLine: '#24314d',
      splitLine: 'rgba(148, 163, 184, 0.12)',
      primary: '#5b9bff',
      areaTop: 'rgba(91, 155, 255, 0.22)',
      areaBottom: 'rgba(91, 155, 255, 0.01)',
    };
  }
  return {
    dark: false,
    text: '#334155',
    muted: '#667085',
    axisLine: '#e4e7ec',
    splitLine: 'rgba(16, 24, 40, 0.06)',
    primary: '#1f6feb',
    areaTop: 'rgba(31, 111, 235, 0.22)',
    areaBottom: 'rgba(31, 111, 235, 0.01)',
  };
}

/** Tooltip escuro elegante e arredondado, padrão de todos os gráficos. */
export function tooltipStyle(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderColor: 'rgba(148, 163, 184, 0.22)',
    borderWidth: 1,
    borderRadius: 10,
    padding: [10, 14],
    textStyle: { color: '#e2e8f0', fontSize: 12 },
    // Não deixa o tooltip vazar do card em telas estreitas.
    confine: true,
    ...extra,
  };
}

/** Crosshair (axisPointer cross) com labels legíveis nos dois temas. */
export function crossPointer(palette: ChartPalette): Record<string, unknown> {
  return {
    type: 'cross',
    crossStyle: { color: palette.muted, width: 1, type: 'dashed' },
    lineStyle: { color: palette.muted, width: 1, type: 'dashed' },
    label: {
      backgroundColor: '#1e293b',
      color: '#e2e8f0',
      fontSize: 11,
      padding: [3, 6],
      formatter: ({ value }: { value: unknown }) =>
        typeof value === 'number' ? fmtAxis(value) : value == null ? '' : String(value),
    },
  };
}

/** Gradiente vertical com fade (objeto simples, sem import de runtime). */
export function areaGradient(palette: ChartPalette): Record<string, unknown> {
  return {
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: palette.areaTop },
      { offset: 1, color: palette.areaBottom },
    ],
  };
}

/** Paleta fixa legível nos dois temas (donuts e barras). */
export const SERIES_COLORS = [
  '#2563eb',
  '#0ea5e9',
  '#14b8a6',
  '#f59e0b',
  '#f97316',
  '#8b5cf6',
  '#ec4899',
  '#22c55e',
  '#64748b',
  '#ef4444',
];
