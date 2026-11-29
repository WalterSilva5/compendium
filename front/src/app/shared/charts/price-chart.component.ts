import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  input,
} from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsCoreOption } from 'echarts/core';
import {
  areaGradient,
  chartPalette,
  crossPointer,
  fmtAxis,
  fmtNum,
  tooltipStyle,
} from './chart-theme';

/**
 * Gráfico de cotação: modo linha ou velas (candlestick, quando o provedor
 * entrega OHLC), com suportes/resistências marcados e médias móveis.
 */
@Component({
  selector: 'app-price-chart',
  imports: [NgxEchartsDirective],
  template: `
    <div
      #chartRef
      echarts
      [options]="options()"
      [autoResize]="true"
      class="echart"
      [style.height]="heightStyle()"
      role="img"
      aria-label="Cotação"
    ></div>
  `,
})
export class PriceChartComponent implements AfterViewInit, OnDestroy {
  readonly labels = input<string[]>([]);
  readonly values = input<number[]>([]);
  readonly opens = input<number[]>([]);
  readonly highs = input<number[]>([]);
  readonly lows = input<number[]>([]);
  readonly supports = input<number[]>([]);
  readonly resistances = input<number[]>([]);
  readonly title = input('');
  /** 'line' (padrão) ou 'candle' — candle cai para linha sem OHLC. */
  readonly mode = input<'line' | 'candle'>('line');
  /** Altura opcional em px; vazia mantém a altura da classe .echart (styles.scss). */
  readonly height = input<number | null>(null);

  @ViewChild('chartRef', { static: true }) private chartRef?: ElementRef<HTMLElement>;
  @ViewChild(NgxEchartsDirective) private chart?: NgxEchartsDirective;
  private observer?: ResizeObserver;

  ngAfterViewInit() {
    const element = this.chartRef?.nativeElement;
    if (!element || typeof ResizeObserver === 'undefined') return;
    // O card costuma medir a largura depois do init; redesenha quando o layout assenta.
    this.observer = new ResizeObserver(() => {
      // resize dentro do próprio callback do observer gera loop: adia um frame
      requestAnimationFrame(() => this.chart?.resize());
    });
    this.observer.observe(element);
    requestAnimationFrame(() => this.chart?.resize());
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  /** Altura inline somente quando o input é informado; senão o CSS global manda. */
  readonly heightStyle = computed<string | null>(() => {
    const h = this.height();
    return h != null && h > 0 ? `${h}px` : null;
  });

  private ma(values: number[], n: number): Array<number | null> {
    return values.map((_, i) => {
      if (i < n - 1) return null;
      const slice = values.slice(i - n + 1, i + 1);
      return Math.round((slice.reduce((a, b) => a + b, 0) / n) * 100) / 100;
    });
  }

  readonly candleAvailable = computed<boolean>(() => {
    const values = this.values();
    return (
      this.mode() === 'candle' &&
      this.opens().length === values.length &&
      this.highs().length === values.length &&
      this.lows().length === values.length
    );
  });

  /**
   * Descarta níveis quase iguais (< 0,5% do anterior, em ordem de preço) para
   * os labels de suporte/resistência não se sobreporem quando os níveis
   * convergem. Devolve a lista exibida em ordem crescente; a numeração
   * (S1..Sn / R1..Rn) segue a lista exibida.
   */
  private dedupeLevels(levels: number[]): number[] {
    const sorted = [...levels].sort((a, b) => a - b);
    const kept: number[] = [];
    for (const level of sorted) {
      const last = kept[kept.length - 1];
      if (last == null || Math.abs(level - last) >= Math.abs(last) * 0.005) kept.push(level);
    }
    return kept;
  }

  readonly options = computed<EChartsCoreOption>(() => {
    const values = this.values();
    const labels = this.labels();
    const supports = this.supports();
    const resistances = this.resistances();
    const candle = this.candleAvailable();
    // O tema é lido no recompute (a classe .app-dark não é signal): trocar
    // série/período reavalia as cores junto com os dados.
    const palette = chartPalette();
    const mm20 = this.ma(values, 20);
    const mm50 = this.ma(values, 50);
    const mm20Color = palette.dark ? '#f59e0b' : '#b54708';
    const mm50Color = palette.dark ? '#a78bfa' : '#7c3aed';

    // A moeda vem embutida no título ("PETR4 (BRL)"): quando é BRL, os valores
    // do tooltip ganham prefixo R$ (as demais seguem como número puro).
    const currencyMatch = /\(([^)]+)\)\s*$/.exec(this.title());
    const isBrl = !!currencyMatch && currencyMatch[1].trim().toUpperCase() === 'BRL';
    const money = (v: number | null | undefined) => (isBrl ? `R$ ${fmtNum(v)}` : fmtNum(v));

    // Velas no ECharts: cada ponto é [abertura, fechamento, mínimo, máximo].
    const candleData = candle
      ? values.map((_, i) => [
          this.opens()[i],
          values[i],
          this.lows()[i],
          this.highs()[i],
        ])
      : [];

    // Suportes/resistências em tracejado (nos dois modos), com label discreto
    // no fim superior da linha e sem sobreposição de níveis quase iguais.
    const supportLines = this.dedupeLevels(supports).map((v, i) => ({
      yAxis: v,
      lineStyle: { type: 'dashed' as const, color: '#0f7b4f', width: 1, opacity: 0.85 },
      label: {
        formatter: `S${i + 1} ${fmtNum(v)}`,
        position: 'insideEndTop' as const,
        fontSize: 10,
        color: '#0f7b4f',
      },
    }));
    const resistanceLines = this.dedupeLevels(resistances).map((v, i) => ({
      yAxis: v,
      lineStyle: { type: 'dashed' as const, color: '#b42318', width: 1, opacity: 0.85 },
      label: {
        formatter: `R${i + 1} ${fmtNum(v)}`,
        position: 'insideEndTop' as const,
        fontSize: 10,
        color: '#b42318',
      },
    }));

    // Série dedicada por tipo de nível: a legenda alterna a visibilidade das
    // markLines (markLine dentro da série Preço não é alternável isoladamente).
    // Os dados ficam nulos — a série existe apenas para a legenda e os valores
    // nulos não alteram a escala do eixo Y; as linhas vêm do markLine.
    const levelsSeries = (name: string, color: string, lines: Array<Record<string, unknown>>) => ({
      name,
      type: 'line',
      data: labels.map(() => null),
      showSymbol: false,
      silent: true,
      lineStyle: { width: 0, opacity: 0, color },
      itemStyle: { color },
      markLine: { symbol: 'none', data: lines },
    });

    const priceSeries: Record<string, unknown> = {
      name: 'Preço',
      ...(candle
        ? {
            type: 'candlestick',
            data: candleData,
            itemStyle: {
              color: '#0f7b4f', // fechamento acima da abertura (alta)
              color0: '#b42318', // fechamento abaixo (queda)
              borderColor: '#0f7b4f',
              borderColor0: '#b42318',
            },
          }
        : {
            type: 'line',
            data: values,
            smooth: false,
            showSymbol: false,
            lineStyle: { width: 2, color: palette.primary },
            itemStyle: { color: palette.primary },
            // Fade sutil abaixo do preço — apenas no modo linha, nunca nas MMs.
            areaStyle: { color: areaGradient(palette) },
          }),
    };

    // Linha do tooltip com marcador colorido e valor alinhado à direita.
    const row = (color: string, name: string, value: string, strong = false) =>
      `<div style="display:flex;align-items:center;gap:7px;margin-top:3px">` +
      `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};flex:none"></span>` +
      `<span style="color:#94a3b8">${name}</span>` +
      `<span style="margin-left:auto;font-weight:${strong ? 700 : 500};color:#e2e8f0">${value}</span></div>`;

    const formatter = (params: unknown): string => {
      const list = (Array.isArray(params) ? params : [params]) as Array<Record<string, unknown>>;
      const first = list[0];
      if (!first) return '';
      const i = Number(first['dataIndex'] ?? 0);
      const close = values[i] ?? null;
      let html =
        `<div style="font-weight:700;color:#e2e8f0">` +
        `${String(first['name'] ?? labels[i] ?? '')}</div>`;
      if (candle) {
        const open = this.opens()[i] ?? null;
        const low = this.lows()[i] ?? null;
        const high = this.highs()[i] ?? null;
        const up = open != null && close != null && close >= open;
        html += row('#94a3b8', 'Abertura', money(open));
        html += row(up ? '#0f7b4f' : '#b42318', 'Fechamento', money(close), true);
        html += row('#94a3b8', 'Mínima', money(low));
        html += row('#94a3b8', 'Máxima', money(high));
      } else {
        html += row(palette.primary, 'Preço', money(close), true);
      }
      html += row(mm20Color, 'MM20', money(mm20[i]));
      html += row(mm50Color, 'MM50', money(mm50[i]));
      // Níveis mais próximos do preço: suporte imediatamente abaixo e
      // resistência imediatamente acima (só quando existem).
      const below =
        close == null ? undefined : supports.filter((s) => s <= close).sort((a, b) => b - a)[0];
      const above =
        close == null ? undefined : resistances.filter((r) => r >= close).sort((a, b) => a - b)[0];
      const parts = [
        below != null ? `S ${money(below)}` : null,
        above != null ? `R ${money(above)}` : null,
      ];
      const levels = parts.filter((p): p is string => p != null);
      if (levels.length) {
        html +=
          `<div style="margin-top:7px;padding-top:5px;border-top:1px solid rgba(148,163,184,0.25);` +
          `color:#94a3b8;font-size:11px">Níveis · ${levels.join(' · ')}</div>`;
      }
      return html;
    };

    // Slider de zoom apenas em séries longas (≈6m diário, 1y/5y): o grid cede
    // espaço para o slider não espremer o gráfico; roda do mouse zooma só com
    // Shift para não roubar o scroll da página.
    const zoomable = labels.length >= 90;

    return {
      title: {
        text: this.title(),
        left: 'center',
        textStyle: { fontSize: 13, fontWeight: 600, color: palette.text },
      },
      tooltip: {
        trigger: 'axis',
        ...tooltipStyle(),
        axisPointer: crossPointer(palette),
        formatter,
      },
      legend: {
        bottom: 0,
        icon: 'roundRect',
        itemWidth: 14,
        itemHeight: 4,
        itemGap: 18,
        textStyle: { color: palette.text, fontSize: 11 },
        // Suportes/Resistências só ganham entrada na legenda quando há níveis.
        data: [
          'Preço',
          'MM20',
          'MM50',
          ...(supports.length ? ['Suportes'] : []),
          ...(resistances.length ? ['Resistências'] : []),
        ],
      },
      grid: { left: 64, right: 20, top: 36, bottom: zoomable ? 76 : 52 },
      ...(zoomable
        ? {
            dataZoom: [
              {
                type: 'slider',
                height: 20,
                bottom: 26,
                showDetail: false,
                brushSelect: true,
                borderColor: palette.axisLine,
                backgroundColor: 'transparent',
                fillerColor: palette.dark
                  ? 'rgba(91, 155, 255, 0.18)'
                  : 'rgba(31, 111, 235, 0.12)',
                handleSize: '85%',
                handleStyle: { color: palette.primary, borderColor: palette.primary },
                moveHandleSize: 4,
                moveHandleStyle: { color: palette.muted },
                dataBackground: {
                  lineStyle: { color: palette.splitLine, width: 1 },
                  areaStyle: {
                    color: palette.dark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(16, 24, 40, 0.04)',
                  },
                },
                selectedDataBackground: {
                  lineStyle: { color: palette.primary, width: 1 },
                  areaStyle: {
                    color: palette.dark ? 'rgba(91, 155, 255, 0.10)' : 'rgba(31, 111, 235, 0.06)',
                  },
                },
              },
              { type: 'inside', zoomOnMouseWheel: 'shift' },
            ],
          }
        : {}),
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: candle,
        axisLine: { lineStyle: { color: palette.axisLine } },
        axisTick: { show: false },
        axisLabel: { color: palette.muted, fontSize: 10.5, hideOverlap: true },
      },
      yAxis: {
        type: 'value',
        scale: true,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: palette.muted, fontSize: 10.5, formatter: (v: number) => fmtAxis(v) },
        splitLine: { lineStyle: { color: palette.splitLine } },
      },
      series: [
        priceSeries,
        {
          name: 'MM20',
          type: 'line',
          data: mm20,
          smooth: true,
          showSymbol: false,
          lineStyle: { type: 'dashed' as const, width: 1.5, color: mm20Color },
          itemStyle: { color: mm20Color },
        },
        {
          name: 'MM50',
          type: 'line',
          data: mm50,
          smooth: true,
          showSymbol: false,
          lineStyle: { type: 'dotted' as const, width: 1.5, color: mm50Color },
          itemStyle: { color: mm50Color },
        },
        // Séries espelho dos markLines de suporte/resistência: alternáveis
        // pela legenda (ligar/desligar as linhas S/R sem afetar o Preço).
        levelsSeries('Suportes', '#0f7b4f', supportLines),
        levelsSeries('Resistências', '#b42318', resistanceLines),
      ],
    };
  });
}
