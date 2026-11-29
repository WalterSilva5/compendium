/**
 * Regras do PLANO DO DIA da rotina diária: transforma o estado consolidado
 * (oportunidades, riscos, caixa, macro) em um checklist acionável, com
 * prioridade e destino no app. Função pura — testável e determinística.
 * Nada aqui recomenda compra/venda: aponta o que observar e o que fazer.
 */

export interface PlanOpportunityInput {
  symbol: string;
  signal?: string;
  ratio?: number | null;
  winRate10?: number | null;
  source: string;
}

export interface PlanRiskInput {
  topSymbol: string;
  topWeightPct: number;
  stressLossBrl: number;
  stressLossPct: number;
  correlatedPair: { a: string; b: string; r: number } | null;
}

export interface PlanCashInput {
  investable: number;
  monthlySurplus: number;
  runwayMonths: number | null;
  hasPortfolio: boolean;
}

export interface PlanMacroInput {
  selic: number | null;
  ipcaAnnual: number | null;
}

export interface PlanItem {
  kind: 'oportunidade' | 'concentracao' | 'correlacao' | 'aporte' | 'reserva' | 'macro' | 'carteira';
  priority: 'alta' | 'media' | 'baixa';
  title: string;
  detail: string;
  url: string;
}

export function buildDailyPlan(input: {
  opportunities: PlanOpportunityInput[];
  risks: PlanRiskInput | null;
  cash: PlanCashInput;
  macro: PlanMacroInput;
}): PlanItem[] {
  const items: PlanItem[] = [];
  const { opportunities, risks, cash, macro } = input;

  // 1. Carteira inexistente: o resto não existe sem ela.
  if (!cash.hasPortfolio) {
    items.push({
      kind: 'carteira',
      priority: 'alta',
      title: 'Cadastre a carteira (ou use a demo)',
      detail:
        'Sem posições não há risco medido nem aporte calibrado. A rotina diária vira notícia — carteira vira processo.',
      url: '/app/portfolio',
    });
    return items;
  }

  // 2. Oportunidades com relação a favor: o que observar hoje.
  for (const opportunity of opportunities) {
    if ((opportunity.ratio ?? 0) >= 1.5) {
      items.push({
        kind: 'oportunidade',
        priority: 'alta',
        title: `Observar ${opportunity.symbol} (ganho/risco ${(opportunity.ratio ?? 0).toFixed(2)}:1)`,
        detail: `${opportunity.source}${opportunity.winRate10 != null ? ` · padrão com ${opportunity.winRate10.toFixed(0)}% de acerto em 10 pregões` : ''}. Confirmar rompimento COM volume; invalida se fechar abaixo do suporte.`,
        url: `/app/tracking?symbol=${encodeURIComponent(opportunity.symbol)}`,
      });
    }
  }

  // 3. Riscos: concentração, estresse e correlação.
  if (risks) {
    if (risks.topWeightPct >= 25) {
      items.push({
        kind: 'concentracao',
        priority: risks.topWeightPct >= 35 ? 'alta' : 'media',
        title: `Concentração em ${risks.topSymbol} (${risks.topWeightPct.toFixed(1)}% da carteira)`,
        detail: `Um choque de −30% custaria R$ ${Math.round(risks.stressLossBrl).toLocaleString('pt-BR')} no total. Teto saudável por posição: 20–25% — avaliar reduzir aos poucos.`,
        url: '/app/portfolio',
      });
    }
    if (risks.correlatedPair && risks.correlatedPair.r >= 0.7) {
      items.push({
        kind: 'correlacao',
        priority: 'media',
        title: `${risks.correlatedPair.a} e ${risks.correlatedPair.b} andam juntos (r=${risks.correlatedPair.r.toFixed(2)})`,
        detail:
          'Duas posições com a mesma causa são UMA aposta com dois nomes. Diversificar por causa (setor/moeda/classe), não por quantidade.',
        url: '/app/analysis',
      });
    }
  }

  // 4. Caixa e aporte do dia.
  if (cash.investable > 0 && cash.monthlySurplus > 0) {
    items.push({
      kind: 'aporte',
      priority: 'media',
      title: `Aporte do dia: até R$ ${Math.round(Math.min(cash.investable, cash.monthlySurplus)).toLocaleString('pt-BR')}`,
      detail: `Disponível R$ ${Math.round(cash.investable).toLocaleString('pt-BR')} · excedente mensal R$ ${Math.round(cash.monthlySurplus).toLocaleString('pt-BR')}. Monte o mapa na Análise (respeita suas restrições em texto).`,
      url: '/app/analysis',
    });
  } else if (cash.investable <= 0) {
    items.push({
      kind: 'reserva',
      priority: 'media',
      title: 'Sem caixa investível hoje',
      detail: 'Reserva em cima do caixa total. Sem sobra, o dia é de gestão (revisar stops, níveis e concentração), não de aporte.',
      url: '/app/finance',
    });
  }

  // 5. Reserva de emergência.
  if (cash.runwayMonths != null && cash.runwayMonths < 6) {
    items.push({
      kind: 'reserva',
      priority: 'alta',
      title: `Reserva curta: ${cash.runwayMonths.toFixed(1)} meses de despesa`,
      detail: 'Padrão planejador: 6–12 meses antes de aumentar risco. Cada aporte em risco com reserva curta é aposta disfarçada.',
      url: '/app/finance',
    });
  }

  // 6. Contexto macro: o vento do dia.
  if (macro.selic != null && macro.ipcaAnnual != null) {
    const real = macro.selic - macro.ipcaAnnual;
    items.push({
      kind: 'macro',
      priority: 'baixa',
      title: `Cenário: juro real ~${real.toFixed(1)}% a.a.`,
      detail:
        real >= 6
          ? 'Juro real alto: renda fixa imbatível no curto — risco só com margem grande. Vento contra bolsa/FIIs.'
          : real <= 3
            ? 'Juro real baixo: o risco passa a ser recompensado — vento a favor de bolsa/FIIs, com tamanho consciente.'
            : 'Juro real intermediário: equilíbrio — núcleo em renda fixa + satélites de risco.',
      url: '/app/opportunities',
    });
  }

  if (!items.length) {
    items.push({
      kind: 'macro',
      priority: 'baixa',
      title: 'Nada urgente no radar de hoje',
      detail:
        'Sem assimetria a favor, concentração alta nem caixa parado: dia de estudar e revisar o diário (processo vence pressa).',
      url: '/app/teach',
    });
  }

  const ORDER: Record<PlanItem['priority'], number> = { alta: 0, media: 1, baixa: 2 };
  return items.sort((a, b) => ORDER[a.priority] - ORDER[b.priority]);
}
