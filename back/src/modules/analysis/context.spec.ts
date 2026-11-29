import { applyContributionContext, mentionedTypes, normalizeText } from './context';

describe('analysis/context', () => {
  const base = [
    { type: 'STOCK', pct: 40, amount: 400, targetPct: 40, currentPct: 40, driftPct: 0 },
    { type: 'FII', pct: 20, amount: 200, targetPct: 20, currentPct: 20, driftPct: 0 },
    { type: 'FIXED_INCOME', pct: 20, amount: 200, targetPct: 20, currentPct: 20, driftPct: 0 },
    { type: 'CRYPTO', pct: 20, amount: 200, targetPct: 20, currentPct: 20, driftPct: 0 },
  ];

  it('normalizeText remove acentos e caixa', () => {
    expect(normalizeText('Cripto e AÇÕES')).toBe('cripto e acoes');
  });

  it('mentionedTypes acha sinônimos', () => {
    expect(mentionedTypes('nada de cripto hoje')).toContain('CRYPTO');
    expect(mentionedTypes('priorize FIIs')).toContain('FII');
    expect(mentionedTypes('sem açoes')).toContain('STOCK');
  });

  it('"nada de cripto" zera cripto e redistribui proporcionalmente', () => {
    const out = applyContributionContext(base, 1000, 'nada de cripto hoje');
    const crypto = out.find((i) => i.type === 'CRYPTO');
    const stock = out.find((i) => i.type === 'STOCK');
    expect(crypto!.pct).toBe(0);
    expect(crypto!.amount).toBe(0);
    // 80% redistribuído: STOCK 40/80 = 50%
    expect(stock!.pct).toBe(50);
    expect(stock!.amount).toBe(500);
    expect(out.reduce((acc, i) => acc + i.pct, 0)).toBeCloseTo(100, 1);
  });

  it('"priorize FIIs" dobra o peso e renormaliza', () => {
    const out = applyContributionContext(base, 1000, 'priorize FIIs');
    const fii = out.find((i) => i.type === 'FII');
    expect(fii!.pct).toBeGreaterThan(20);
    expect(out.reduce((acc, i) => acc + i.pct, 0)).toBeLessThanOrEqual(100.01);
    expect(fii!.amount).toBeCloseTo((fii!.pct / 100) * 1000, 0);
  });

  it('"só renda fixa" concentra tudo em FIXED_INCOME', () => {
    const out = applyContributionContext(base, 1000, 'só renda fixa');
    const fi = out.find((i) => i.type === 'FIXED_INCOME');
    expect(fi!.pct).toBe(100);
    expect(fi!.amount).toBe(1000);
    expect(out.filter((i) => i.type !== 'FIXED_INCOME').every((i) => i.amount === 0)).toBe(true);
  });

  it('contexto vazio não muda nada', () => {
    const out = applyContributionContext(base, 1000, '');
    expect(out).toEqual(base);
  });
});
