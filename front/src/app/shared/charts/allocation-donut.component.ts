import { Component, computed, input } from '@angular/core';
import { NgxEchartsDirective } from 'ngx-echarts';
import type { EChartsCoreOption } from 'echarts/core';
import { SERIES_COLORS, chartPalette, tooltipStyle } from './chart-theme';

export interface DonutSlice {
  name: string;
  value: number;
}

/** Donut de alocação (ECharts) — sem dependência pesada no template. */
@Component({
  selector: 'app-allocation-donut',
  imports: [NgxEchartsDirective],
  template: `<div echarts [options]="options()" class="echart" role="img" aria-label="Alocação"></div>`,
})
export class AllocationDonutComponent {
  readonly data = input<DonutSlice[]>([]);
  readonly title = input('Alocação');

  readonly options = computed<EChartsCoreOption>(() => {
    // O tema é lido no recompute (a classe .app-dark não é signal).
    const palette = chartPalette();
    return {
      title: {
        text: this.title(),
        left: 'center',
        textStyle: { fontSize: 13, fontWeight: 600, color: palette.text },
      },
      tooltip: {
        trigger: 'item',
        ...tooltipStyle(),
        valueFormatter: (v: unknown) => `${Number(v).toFixed(1)}%`,
      },
      legend: {
        bottom: 0,
        type: 'scroll',
        icon: 'circle',
        itemWidth: 9,
        itemHeight: 9,
        itemGap: 12,
        textStyle: { color: palette.text, fontSize: 11 },
        inactiveColor: palette.muted,
        pageIconColor: palette.primary,
        pageIconInactiveColor: palette.axisLine,
        pageTextStyle: { color: palette.muted },
      },
      series: [
        {
          type: 'pie',
          radius: ['52%', '76%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          // Borda na cor do card separa as fatias com leve chanfro.
          itemStyle: {
            borderColor: palette.dark ? '#111a2e' : '#ffffff',
            borderWidth: 2,
            borderRadius: 4,
          },
          label: { formatter: '{b}\n{d}%', fontSize: 11, color: palette.text, lineHeight: 15 },
          labelLine: { lineStyle: { color: palette.muted } },
          emphasis: { scaleSize: 5 },
          data: this.data().map((d, i) => ({
            name: d.name,
            value: Number(d.value.toFixed(2)),
            itemStyle: { color: SERIES_COLORS[i % SERIES_COLORS.length] },
          })),
        },
      ],
    };
  });
}
