import { Component, computed, input } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsCoreOption } from 'echarts/core';
import { chartPalette, fmtNum, tooltipStyle } from './chart-theme';

export interface BarItem {
  name: string;
  current: number;
  target: number;
}

/** Barras atual × meta (rebalanceamento). */
@Component({
  selector: 'app-target-bars',
  imports: [NgxEchartsDirective],
  template: `<div echarts [options]="options()" class="echart" role="img" aria-label="Atual versus meta"></div>`,
})
export class TargetBarsComponent {
  readonly data = input<BarItem[]>([]);

  readonly options = computed<EChartsCoreOption>(() => {
    const items = this.data();
    // O tema é lido no recompute (a classe .app-dark não é signal).
    const palette = chartPalette();
    // Meta em tom neutro para o "Atual" (primário) dominar a leitura.
    const targetColor = palette.dark ? '#5b6b85' : '#98a2b3';
    return {
      tooltip: {
        trigger: 'axis',
        ...tooltipStyle(),
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: palette.dark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(16, 24, 40, 0.05)',
          },
        },
        formatter: (params: unknown) => {
          const list = (Array.isArray(params) ? params : [params]) as Array<
            Record<string, unknown>
          >;
          if (!list.length) return '';
          const row = (color: string, label: string, param?: Record<string, unknown>) =>
            `<div style="display:flex;align-items:center;gap:7px;margin-top:3px">` +
            `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${color};flex:none"></span>` +
            `<span style="color:#94a3b8">${label}</span>` +
            `<span style="margin-left:auto;font-weight:600;color:#e2e8f0">` +
            `${
              param && param['value'] != null && param['value'] !== '-'
                ? fmtNum(Number(param['value']))
                : '—'
            }</span></div>`;
          return (
            `<div style="font-weight:700;color:#e2e8f0">${String(list[0]['name'] ?? '')}</div>` +
            row(palette.primary, 'Atual', list.find((p) => p['seriesName'] === 'Atual')) +
            row(targetColor, 'Meta', list.find((p) => p['seriesName'] === 'Meta'))
          );
        },
      },
      legend: {
        bottom: 0,
        icon: 'roundRect',
        itemWidth: 12,
        itemHeight: 8,
        itemGap: 16,
        textStyle: { color: palette.text, fontSize: 11 },
        data: ['Atual', 'Meta'],
      },
      grid: { left: 44, right: 16, top: 20, bottom: 48 },
      xAxis: {
        type: 'category',
        data: items.map((i) => i.name),
        axisLine: { lineStyle: { color: palette.axisLine } },
        axisTick: { show: false },
        axisLabel: { color: palette.muted, fontSize: 10.5, hideOverlap: true },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: palette.muted, fontSize: 10.5, formatter: (v: number) => fmtNum(v) },
        splitLine: { lineStyle: { color: palette.splitLine } },
      },
      series: [
        {
          name: 'Atual',
          type: 'bar',
          data: items.map((i) => i.current),
          barMaxWidth: 26,
          itemStyle: { color: palette.primary, borderRadius: [4, 4, 0, 0] },
        },
        {
          name: 'Meta',
          type: 'bar',
          data: items.map((i) => i.target),
          barMaxWidth: 26,
          itemStyle: { color: targetColor, borderRadius: [4, 4, 0, 0] },
        },
      ],
    };
  });
}
