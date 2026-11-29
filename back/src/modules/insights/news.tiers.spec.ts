import { NewsItem, tierOf } from './news.service';

describe('news tiers (ceticismo de mídia)', () => {
  it('BBC é wire factual (A); InfoMoney/Exame são opinião (C)', () => {
    expect(tierOf('BBC News').tier).toBe('A');
    expect(tierOf('InfoMoney').tier).toBe('C');
    expect(tierOf('Exame').tier).toBe('C');
    expect(tierOf('Agência Brasil').note).toContain('parte interessada');
  });

  it('fonte desconhecida cai no pior tier com nota cética', () => {
    const meta = tierOf('Blog do Zap');
    expect(meta.tier).toBe('C');
    expect(meta.note).toContain('OPINIÃO');
  });

  it('ordenação por tier: fato antes de opinião', () => {
    const RANK: Record<'A' | 'B' | 'C', number> = { A: 0, B: 1, C: 2 };
    const items: NewsItem[] = [
      { title: 'opinião', url: 'u1', source: 'InfoMoney', tier: 'C' },
      { title: 'fato', url: 'u2', source: 'BBC News', tier: 'A' },
      { title: 'setor', url: 'u3', source: 'CoinDesk', tier: 'B' },
    ];
    const sorted = [...items].sort((a, b) => RANK[a.tier || 'C'] - RANK[b.tier || 'C']);
    expect(sorted.map((i) => i.source)).toEqual(['BBC News', 'CoinDesk', 'InfoMoney']);
  });
});
