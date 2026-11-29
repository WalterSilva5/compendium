import { Injectable, Logger } from '@nestjs/common';

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt?: string;
  /** Tier de confiabilidade (A=fato/wire, B=factual com viés, C=opinião/promoção). */
  tier?: 'A' | 'B' | 'C';
  /** Nota cética da fonte (para o agente pesar, não para o usuário decorar). */
  tierNote?: string;
}

/**
 * Tiers de mídia: o app trata notícia como ALEGAÇÃO, e opinião de analista
 * como reivindicação sem track record auditável — quem acertasse teria
 * carteira, não coluna. Fato primário (balanço, dados BCB/CVM, preço de
 * mercado) sempre vale mais que manchete.
 */
export const SOURCE_TIERS: Record<string, { tier: 'A' | 'B' | 'C'; note: string }> = {
  'BBC News': {
    tier: 'A',
    note: 'Wire internacional factual: reporta fatos, raramente recomenda. Use como sinal de evento, não de direção.',
  },
  'Money Times': {
    tier: 'B',
    note: 'Agregador factual rápido, mas reescreve releases: cheque no fato primário antes de citar.',
  },
  'CoinDesk': {
    tier: 'B',
    note: 'Fatos do setor cripto com viés inerente (o setor paga o site): bom para evento, ruim para tese.',
  },
  'InfoMoney': {
    tier: 'C',
    note: 'Muito conteúdo de "analistas" sem track record auditável: trate colunas como OPINIÃO de parte interessada, nunca como fato.',
  },
  'Exame': {
    tier: 'C',
    note: 'Revista de negócios com forte carga opinativa: manchete não é fato; ignore recomendações e procure o número primário.',
  },
  'Agência Brasil': {
    tier: 'C',
    note: 'Estatal: parte interessada do governo — a MESMA régua cética fiscal do app. Fato com fonte oficial pode vir; narrativa oficial não.',
  },
  'The Block': {
    tier: 'C',
    note: 'Cripto com histórico promocional (envolvido em casos de conflito): só use como pista para checar em fonte primária.',
  },
};

const DEFAULT_FEEDS: Array<{ source: string; url: string }> = [
  { source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/rss.xml' },
  { source: 'Money Times', url: 'https://www.moneytimes.com.br/feed/' },
  { source: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
  { source: 'InfoMoney', url: 'https://www.infomoney.com.br/feed/' },
  { source: 'Exame', url: 'https://exame.com/feed/' },
  { source: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml' },
  { source: 'The Block', url: 'https://www.theblock.co/rss.xml' },
];

/** Tier desconhecido assume o pior: opinião não auditável. */
export function tierOf(source: string): { tier: 'A' | 'B' | 'C'; note: string } {
  return (
    SOURCE_TIERS[source] || {
      tier: 'C',
      note: 'Fonte não classificada: trate como OPINIÃO não auditada até checar o fato primário.',
    }
  );
}

/** Busca manchetes de notícias via RSS (sem chave de API). */
@Injectable()
export class NewsService {
  private readonly logger = new Logger(NewsService.name);

  async headlines(limit = 12): Promise<NewsItem[]> {
    const feeds = this.feeds();
    const perFeed = Math.max(1, Math.ceil(limit / feeds.length));

    const results = await Promise.allSettled(
      feeds.map((feed) => this.fetchFeed(feed, perFeed)),
    );

    const items: NewsItem[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled') items.push(...result.value);
    }
    // Tier A/B primeiro (fato antes de opinião), depois por data.
    const RANK: Record<'A' | 'B' | 'C', number> = { A: 0, B: 1, C: 2 };
    return items
      .sort((a, b) => RANK[a.tier || 'C'] - RANK[b.tier || 'C'])
      .slice(0, limit);
  }

  private feeds(): Array<{ source: string; url: string }> {
    const env = process.env.INSIGHT_NEWS_FEEDS;
    if (!env) return DEFAULT_FEEDS;
    return env
      .split(',')
      .map((raw) => raw.trim())
      .filter((url) => url.startsWith('http'))
      .map((url) => ({ source: this.hostOf(url), url }));
  }

  private hostOf(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return url;
    }
  }

  private async fetchFeed(
    feed: { source: string; url: string },
    count: number,
  ): Promise<NewsItem[]> {
    try {
      const response = await fetch(feed.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (wsi-invest-ai/0.1)',
          Accept: 'application/rss+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const meta = tierOf(feed.source);
      return this.parseRss(xml)
        .slice(0, count)
        .map((item) => ({
          ...item,
          source: feed.source,
          tier: meta.tier,
          tierNote: meta.note,
        }));
    } catch (error) {
      this.logger.warn(`Feed ${feed.source} falhou: ${(error as Error).message}`);
      return [];
    }
  }

  private parseRss(xml: string): Array<{ title: string; url: string; publishedAt?: string }> {
    const items: Array<{ title: string; url: string; publishedAt?: string }> = [];
    const itemRe = /<item[^>]*>([\s\S]*?)<\/item>/gi;
    let match: RegExpExecArray | null;
    while ((match = itemRe.exec(xml)) !== null) {
      const block = match[1];
      const title = this.tag(block, 'title');
      const url = this.tag(block, 'link') || this.tag(block, 'guid');
      if (!title) continue;
      items.push({
        title,
        url,
        publishedAt: this.tag(block, 'pubDate') || undefined,
      });
      if (items.length >= 30) break;
    }
    return items;
  }

  private tag(block: string, name: string): string {
    const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
    if (!m) return '';
    return this.decode(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim());
  }

  private decode(value: string): string {
    return value
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }
}
