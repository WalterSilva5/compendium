import { Component, computed, input } from '@angular/core';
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

/** Linha de evolução/projeção (ECharts). */
@Component({
  selector: 'app-trend-line',
  imports: [NgxEchartsDirective],
  template: `<div echarts [options]="options()" class="echart" role="img" aria-label="Evolução"></div>`,
})
export class TrendLineComponent {
  readonly labels = input<string[]>([]);
  readonly values = input<number[]>([]);
  readonly title = input('Evolução');

  readonly options = computed<EChartsCoreOption>(() => {
    const labels = this.labels();
    const values = this.values();
    // O tema é lido no recompute (a classe .app-dark não é signal).
    const palette = chartPalette();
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
        formatter: (params: unknown) => {
          const list = (Array.isArray(params) ? params : [params]) as Array<
            Record<string, unknown>
          >;
          const first = list[0];
          if (!first) return '';
          const i = Number(first['dataIndex'] ?? 0);
          return (
            `<div style="font-weight:700;color:#e2e8f0">${String(first['name'] ?? labels[i] ?? '')}</div>` +
            `<div style="display:flex;align-items:center;gap:7px;margin-top:3px">` +
            `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${palette.primary};flex:none"></span>` +
            `<span style="color:#94a3b8">Valor</span>` +
            `<span style="margin-left:auto;font-weight:700;color:#e2e8f0">${fmtNum(values[i])}</span>` +
            `</div>`
          );
        },
      },
      grid: { left: 64, right: 16, top: 40, bottom: 28 },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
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
        {
          name: 'Valor',
          type: 'line',
          data: values,
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: palette.primary },
          itemStyle: { color: palette.primary },
          // Fade sutil abaixo da curva (série de valor, não é média móvel).
          areaStyle: { color: areaGradient(palette) },
        },
      ],
    };
  });
}
