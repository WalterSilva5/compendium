import { breakevenWinRate, dayTradeCosts, dayTradeIr, livingMath, roundTripCost } from './daytrade';

describe('roundTripCost (custo de ida+volta de uma operação)', () => {
  it('ticket 10 mil com corretagem 0: só emolumentos B3 (0,0331%/lado × 2 lados) = R$ 6,62', () => {
    expect(roundTripCost(10000, 0)).toBeCloseTo(6.62, 6);
  });

  it('corretagem fixa entra por ORDEM (2 ordens por round trip)', () => {
    expect(roundTripCost(10000, 1)).toBeCloseTo(8.62, 6); // 2×1 + 6,62
  });

  it('emolumento custom por lado é respeitado', () => {
    expect(roundTripCost(10000, 0, 0.001)).toBeCloseTo(20, 6); // 2 × 10000 × 0,1%
  });

  it('ticket inválido → null', () => {
    expect(roundTripCost(0, 0)).toBeNull();
    expect(roundTripCost(-100, 0)).toBeNull();
    expect(roundTripCost(Number.NaN, 0)).toBeNull();
  });
});

describe('dayTradeCosts (custo mensal e % só para pagar custos)', () => {
  it('5 trades/dia × 20 pregões, ticket 10 mil: R$ 662/mês, 0,0662% do volume', () => {
    // 100 round trips × R$ 6,62 = R$ 662 sobre R$ 1.000.000 movimentados
    // (0,0662% = 0,662‰ do volume mensal — só emolumentos, corretagem zero).
    const costs = dayTradeCosts({
      avgTicket: 10000,
      tradesPerDay: 5,
      daysPerMonth: 20,
      brokerageFixed: 0,
    });
    expect(costs!.monthlyTrades).toBe(100);
    expect(costs!.monthlyCostBrl).toBeCloseTo(662, 6);
    expect(costs!.monthlyVolumeBrl).toBeCloseTo(1000000, 6);
    expect(costs!.monthlyCostPct).toBeCloseTo(0.0662, 6);
    expect(costs!.roundTripCostPct).toBeCloseTo(0.0662, 6);
  });

  it('corretagem de R$ 1/ordem soma R$ 200/mês nesse ritmo', () => {
    const costs = dayTradeCosts({
      avgTicket: 10000,
      tradesPerDay: 5,
      daysPerMonth: 20,
      brokerageFixed: 1,
    });
    expect(costs!.monthlyCostBrl).toBeCloseTo(862, 6); // 662 + 2×1×100
  });

  it('parâmetros inválidos → null', () => {
    expect(dayTradeCosts({ avgTicket: 0, tradesPerDay: 5, daysPerMonth: 20 })).toBeNull();
    expect(dayTradeCosts({ avgTicket: 10000, tradesPerDay: 0, daysPerMonth: 20 })).toBeNull();
    expect(dayTradeCosts({ avgTicket: 10000, tradesPerDay: 5, daysPerMonth: 0 })).toBeNull();
  });
});

describe('breakevenWinRate (winrate mínimo para expectativa zero)', () => {
  it('payoff 1 e custo 0,1%/trade → 50,05%', () => {
    expect(breakevenWinRate(1, 0.001)).toBeCloseTo(0.5005, 6);
  });

  it('sem custo e payoff 2 → 1/3 (payoff alto permite winrate baixo)', () => {
    expect(breakevenWinRate(2, 0)).toBeCloseTo(1 / 3, 6);
  });

  it('custo real de emolumentos (0,0662%/trade) com payoff 1,5 → ~40,03%', () => {
    expect(breakevenWinRate(1.5, 0.000662)).toBeCloseTo(0.400265, 5);
  });

  it('encadeado: custo do dayTradeCosts com payoff 1 → 50,03%', () => {
    const costs = dayTradeCosts({ avgTicket: 10000, tradesPerDay: 5, daysPerMonth: 20 });
    expect(breakevenWinRate(1, costs!.roundTripCostPct / 100)).toBeCloseTo(0.500331, 5);
  });

  it('payoff inválido → null', () => {
    expect(breakevenWinRate(0, 0.001)).toBeNull();
    expect(breakevenWinRate(-1, 0.001)).toBeNull();
  });
});

describe('dayTradeIr (IR educacional de day trade)', () => {
  it('ganhos 5.000 e perdas 2.000 → líquido 3.000, IR 20% = 600, líquido final 2.400', () => {
    const ir = dayTradeIr({ grossProfitMonth: 5000, grossLossMonth: 2000 });
    expect(ir!.netMonth).toBe(3000);
    expect(ir!.tax).toBe(600);
    expect(ir!.netAfterTax).toBe(2400);
  });

  it('mês negativo não gera IR', () => {
    const ir = dayTradeIr({ grossProfitMonth: 1000, grossLossMonth: 2500 });
    expect(ir!.netMonth).toBe(-1500);
    expect(ir!.tax).toBe(0);
  });

  it('note lembra da alíquota, da falta de isenção mensal e do contador', () => {
    const ir = dayTradeIr({ grossProfitMonth: 5000, grossLossMonth: 2000 });
    expect(ir!.note).toContain('20%');
    expect(ir!.note.toLowerCase()).toContain('isenção');
    expect(ir!.note).toContain('contador');
  });

  it('valores inválidos → null', () => {
    expect(dayTradeIr({ grossProfitMonth: -1, grossLossMonth: 0 })).toBeNull();
    expect(dayTradeIr({ grossProfitMonth: Number.NaN, grossLossMonth: 0 })).toBeNull();
  });
});

describe('livingMath (a conta de viver de trading)', () => {
  it('capital 10 mil para renda de 8 mil/mês: exige 80%/mês — bandeiras vermelhas', () => {
    const living = livingMath({
      capital: 10000,
      monthlyIncomeNeeded: 8000,
      avgMonthlyReturnPctRealistic: 1,
    });
    expect(living!.requiredReturnPct).toBeCloseTo(80, 6);
    expect(living!.capitalNeeded).toBeCloseTo(1200000, 6); // 8000 / 0,01 × 1,5
    expect(living!.shortfallBrl).toBeCloseTo(1190000, 6);
    expect(living!.redFlags.some((f) => f.includes('abaixo do necessário'))).toBe(true);
    expect(living!.redFlags.some((f) => f.includes('exige 80%/mês'))).toBe(true);
  });

  it('capital 1,2 mi com retorno 1%: régua fecha (capitalNeeded = R$ 1,2 mi)', () => {
    const living = livingMath({
      capital: 1200000,
      monthlyIncomeNeeded: 8000,
      avgMonthlyReturnPctRealistic: 1,
    });
    expect(living!.requiredReturnPct).toBeCloseTo(0.6667, 3);
    expect(living!.capitalNeeded).toBeCloseTo(1200000, 6);
    expect(living!.shortfallBrl).toBe(0);
    expect(living!.redFlags.some((f) => f.includes('abaixo do necessário'))).toBe(false);
    expect(living!.redFlags.some((f) => f.includes('exige'))).toBe(false);
  });

  it('retorno informado acima de 2%/mês gera bandeira de irrealismo', () => {
    const living = livingMath({
      capital: 2000000,
      monthlyIncomeNeeded: 8000,
      avgMonthlyReturnPctRealistic: 3,
    });
    expect(living!.redFlags.some((f) => f.includes('acima da faixa educacional'))).toBe(true);
    expect(living!.redFlags.some((f) => f.includes('abaixo do necessário'))).toBe(false);
  });

  it('sempre avisa sobre reserva separada e capital inválido → null', () => {
    const living = livingMath({
      capital: 1200000,
      monthlyIncomeNeeded: 8000,
      avgMonthlyReturnPctRealistic: 1,
    });
    expect(living!.redFlags.some((f) => f.includes('reserva separada'))).toBe(true);
    expect(livingMath({ capital: 0, monthlyIncomeNeeded: 8000, avgMonthlyReturnPctRealistic: 1 })).toBeNull();
    expect(livingMath({ capital: 1000, monthlyIncomeNeeded: 8000, avgMonthlyReturnPctRealistic: 0 })).toBeNull();
  });
});
