/**
 * Matemática do day trade — funções puras, sem I/O e sem estado.
 *
 * Cobre as quatro contas que todo day trader precisa fazer ANTES de operar:
 * 1. Custo real de ida+volta (emolumentos B3 + corretagem) e o custo mensal;
 * 2. Winrate mínimo de breakeven dado o payoff e o custo por operação;
 * 3. IR de day trade (educacional: 20% sobre o líquido mensal positivo);
 * 4. A régua de "viver disso": capital necessário para a renda com folga.
 *
 * Tudo aqui é educacional e determinístico — nada é recomendação de investimento.
 */

/** Emolumentos B3 ≈ 0,0331% por lado (fração do valor da ordem cobrada em CADA lado). */
export const EMOLUMENTOS_PCT_POR_LADO = 0.000331;

/**
 * Custo de ida+volta de UMA operação completa (compra + venda).
 * São 2 ordens: corretagem fixa por ordem + emolumentos sobre cada lado.
 * brokerageFixed: R$ por ordem (0 em muitas corretoras — fica como parâmetro).
 */
export function roundTripCost(
  avgTicket: number,
  brokerageFixed = 0,
  emolumentosPct = EMOLUMENTOS_PCT_POR_LADO,
): number | null {
  if (!Number.isFinite(avgTicket) || avgTicket <= 0) return null;
  if (!Number.isFinite(brokerageFixed) || brokerageFixed < 0) return null;
  if (!Number.isFinite(emolumentosPct) || emolumentosPct < 0) return null;
  return 2 * brokerageFixed + 2 * avgTicket * emolumentosPct;
}

export interface DayTradeCostsInput {
  /** Valor médio de cada operação (round trip) em BRL. */
  avgTicket: number;
  tradesPerDay: number;
  /** Pregões no mês (padrão 20). */
  daysPerMonth?: number;
  /** Corretagem fixa por ORDEM em R$ (padrão 0). */
  brokerageFixed?: number;
  /** Fração de emolumentos por lado (padrão B3 0,0331%). */
  emolumentosPct?: number;
}

export interface DayTradeCostsResult {
  roundTripCostBrl: number;
  roundTripCostPct: number;
  monthlyTrades: number;
  monthlyCostBrl: number;
  monthlyVolumeBrl: number;
  /** % do volume mensal que o trader precisa ganhar SÓ para pagar os custos. */
  monthlyCostPct: number;
  note: string;
}

/**
 * Custo mensal do day trade = trades/dia × pregões × round trip, e o retorno %
 * que o trader precisa SÓ para pagar custos:
 *   custoMensal / (avgTicket × tradesPerDay × daysPerMonth)
 * (que equivale ao custo de cada round trip como % do ticket).
 */
export function dayTradeCosts(input: DayTradeCostsInput): DayTradeCostsResult | null {
  const {
    avgTicket,
    tradesPerDay,
    daysPerMonth = 20,
    brokerageFixed = 0,
    emolumentosPct = EMOLUMENTOS_PCT_POR_LADO,
  } = input;
  if (!Number.isFinite(tradesPerDay) || tradesPerDay <= 0) return null;
  if (!Number.isFinite(daysPerMonth) || daysPerMonth <= 0) return null;
  const roundTrip = roundTripCost(avgTicket, brokerageFixed, emolumentosPct);
  if (roundTrip == null) return null;
  const monthlyTrades = tradesPerDay * daysPerMonth;
  const monthlyCostBrl = monthlyTrades * roundTrip;
  const monthlyVolumeBrl = avgTicket * monthlyTrades;
  return {
    roundTripCostBrl: round2(roundTrip),
    roundTripCostPct: round4((roundTrip / avgTicket) * 100),
    monthlyTrades,
    monthlyCostBrl: round2(monthlyCostBrl),
    monthlyVolumeBrl: round2(monthlyVolumeBrl),
    monthlyCostPct: round4((monthlyCostBrl / monthlyVolumeBrl) * 100),
    note:
      'Custo mensal = trades/dia × pregões × round trip. O % é sobre o volume movimentado: cada operação precisa render isso só para empatar com os custos (sem contar slippage).',
  };
}

/**
 * Winrate mínimo para expectativa ZERO por operação, dado o payoff
 * (ganho médio ÷ perda média) e o custo por trade (fração do ticket,
 * ex.: 0.001 = 0,1%).
 *
 * Derivação: cada trade paga o custo c vença ou perca. Com perda média L = 1
 * e ganho médio G = payoff:
 *   E = wr·(G − c) − (1 − wr)·(L + c) = wr·(G + L) − L − c   (os wr·c cancelam)
 *   E = 0  ⟹  wr = (1 + c) / (1 + payoff)
 *
 * Exemplo: payoff 1 e custo 0,1%/trade → (1 + 0,001)/2 = 50,05% de winrate
 * só para empatar — o custo empurra o breakeven PARA CIMA do 50% intuitivo.
 * Se o resultado passar de 1, nenhum winrate cobre payoff+custo informados.
 */
export function breakevenWinRate(payoff: number, costPctPerTrade: number): number | null {
  if (!Number.isFinite(payoff) || payoff <= 0) return null;
  if (!Number.isFinite(costPctPerTrade) || costPctPerTrade < 0) return null;
  return (1 + costPctPerTrade) / (1 + payoff);
}

export interface DayTradeIrInput {
  /** Soma dos ganhos de day trade do mês (R$). */
  grossProfitMonth: number;
  /** Soma das perdas de day trade do mês (R$). */
  grossLossMonth: number;
}

export interface DayTradeIrResult {
  /** Líquido do mês: ganhos − perdas de day trade (antes do IR). */
  netMonth: number;
  tax: number;
  netAfterTax: number;
  note: string;
}

/**
 * IR de day trade — EDUCACIONAL.
 * Ganho líquido do mês = ganhos − perdas de day trade; alíquota de 20% sobre o
 * líquido POSITIVO. Não há isenção mensal para day trade (a isenção de R$ 20
 * mil/mês vale para operações comuns/swing). Mês negativo não gera IR.
 */
export function dayTradeIr(input: DayTradeIrInput): DayTradeIrResult | null {
  const { grossProfitMonth, grossLossMonth } = input;
  if (!Number.isFinite(grossProfitMonth) || !Number.isFinite(grossLossMonth)) return null;
  if (grossProfitMonth < 0 || grossLossMonth < 0) return null;
  const netMonth = grossProfitMonth - grossLossMonth;
  const tax = netMonth > 0 ? netMonth * 0.2 : 0;
  return {
    netMonth: round2(netMonth),
    tax: round2(tax),
    netAfterTax: round2(netMonth - tax),
    note:
      'IR EDUCACIONAL: 20% sobre o líquido POSITIVO do mês em day trade — sem isenção mensal (a de R$ 20 mil vale para swing, não para day trade). Mês negativo não paga IR e a perda compensa ganhos de day trade nos meses seguintes; prejuízos de operações comuns (swing) podem compensar ganhos de day trade até o fim do ano-calendário. Confirme com contador/Receita Federal antes de declarar.',
  };
}

export interface LivingMathInput {
  capital: number;
  /** Renda mensal que o trader quer tirar da operação (R$). */
  monthlyIncomeNeeded: number;
  /** Retorno mensal REALISTA em %, informado pelo usuário (faixa educacional: 0,5–2%). */
  avgMonthlyReturnPctRealistic: number;
  /** Drawdown máximo esperado da estratégia em % (padrão 20). */
  maxDrawdownPct?: number;
}

export interface LivingMathResult {
  capital: number;
  monthlyIncomeNeeded: number;
  /** Retorno mensal que o capital ATUAL precisa só para pagar a renda (%). */
  requiredReturnPct: number;
  avgMonthlyReturnPctRealistic: number;
  /** Capital que paga a renda no retorno realista, com folga: renda ÷ retorno × 1,5. */
  capitalNeeded: number;
  /** Quanto falta de capital (0 se o atual já cobre). */
  shortfallBrl: number;
  redFlags: string[];
  note: string;
}

/**
 * A régua de "viver de trading": dado o retorno mensal realista, qual capital
 * paga a renda exigida com folga para meses negativos.
 * Formalização: capitalNeeded = monthlyIncomeNeeded / (retorno/100) × 1,5 de
 * folga — com 2%/mês isso dá 75× a renda mensal (a régua popular de "24× a
 * renda" embute ~4%/mês líquido, otimista demais).
 */
export function livingMath(input: LivingMathInput): LivingMathResult | null {
  const { capital, monthlyIncomeNeeded, avgMonthlyReturnPctRealistic, maxDrawdownPct = 20 } = input;
  if (!Number.isFinite(capital) || capital <= 0) return null;
  if (!Number.isFinite(monthlyIncomeNeeded) || monthlyIncomeNeeded <= 0) return null;
  if (!Number.isFinite(avgMonthlyReturnPctRealistic) || avgMonthlyReturnPctRealistic <= 0) return null;
  if (!Number.isFinite(maxDrawdownPct) || maxDrawdownPct < 0) return null;

  const requiredReturnPct = (monthlyIncomeNeeded / capital) * 100;
  const capitalNeeded = (monthlyIncomeNeeded / (avgMonthlyReturnPctRealistic / 100)) * 1.5;

  const redFlags: string[] = [];
  if (capital < capitalNeeded) {
    redFlags.push(
      `capital atual (R$ ${round2(capital)}) abaixo do necessário (R$ ${round2(capitalNeeded)}) — faltam R$ ${round2(capitalNeeded - capital)}`,
    );
  }
  if (requiredReturnPct > 2) {
    redFlags.push(
      `pagar R$ ${round2(monthlyIncomeNeeded)}/mês com R$ ${round2(capital)} exige ${round2(requiredReturnPct)}%/mês — acima da faixa realista (0,5–2%/mês)`,
    );
  }
  if (avgMonthlyReturnPctRealistic > 2) {
    redFlags.push(
      `retorno informado (${round2(avgMonthlyReturnPctRealistic)}%/mês) acima da faixa educacional — 0,5–2%/mês consistente já é MUITO bom`,
    );
  }
  redFlags.push(
    `sem reserva separada: num drawdown típico de ${round2(maxDrawdownPct)}% a renda teria que sair do próprio capital — mantenha reserva de emergência fora da conta de trading`,
  );

  return {
    capital: round2(capital),
    monthlyIncomeNeeded: round2(monthlyIncomeNeeded),
    requiredReturnPct: round4(requiredReturnPct),
    avgMonthlyReturnPctRealistic: round2(avgMonthlyReturnPctRealistic),
    capitalNeeded: round2(capitalNeeded),
    shortfallBrl: capital >= capitalNeeded ? 0 : round2(capitalNeeded - capital),
    redFlags,
    note:
      'Faixa educacional de retorno mensal realista: 0,5–2%/mês (consistente já é MUITO bom). Régua: capitalNeeded = renda ÷ retorno × 1,5 de folga para meses negativos, custos e IR. A maioria dos traders não sustenta nem a faixa — trate como cenário, não promessa.',
  };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}
