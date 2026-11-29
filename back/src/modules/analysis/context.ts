/**
 * Contexto livre do aporte do dia: converte restrições/preferências escritas
 * em texto ("nada de cripto hoje", "priorize FIIs", "só renda fixa") em
 * ajustes no mapa de distribuição. Função pura — testável.
 *
 * Tipos de ativo: STOCK, FII, FIXED_INCOME, ETF, CRYPTO, CASH.
 */

export const TYPE_SYNONYMS: Record<string, string[]> = {
  STOCK: ['acoes', 'acao', 'ação', 'ações', 'stocks', 'bolsa'],
  FII: ['fii', 'fiis', 'imobiliario', 'imobiliário', 'imoveis', 'imóveis', 'lajes'],
  FIXED_INCOME: ['renda fixa', 'tesouro', 'cdb', 'lci', 'lca', 'fixed'],
  ETF: ['etf', 'etfs', 'bova11', 'ivvb11', 'indice', 'índice'],
  CRYPTO: ['cripto', 'criptoativos', 'btc', 'eth', 'bitcoin', 'ethereum', 'solana'],
  CASH: ['caixa', 'reserva', 'liquidez', 'saldo'],
};

/** Normaliza texto (sem acento, minúsculo, pontuação fora). */
export function normalizeText(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Encontra os tipos citados no texto pelos sinônimos. */
export function mentionedTypes(context: string): string[] {
  const text = normalizeText(context);
  if (!text) return [];
  const found: string[] = [];
  for (const [type, synonyms] of Object.entries(TYPE_SYNONYMS)) {
    if (synonyms.some((syn) => text.includes(syn)) && !found.includes(type)) found.push(type);
  }
  return found;
}

export interface MapItem {
  type: string;
  pct: number;
  amount: number;
  targetPct: number;
  currentPct: number;
  driftPct: number;
}

/**
 * Aplica o contexto ao mapa:
 * - "nada de X", "sem X", "não X" → zera X e redistribui proporcionalmente;
 * - "priorize X" → dobra o peso de X (até o teto do que sobrou);
 * - "só X", "apenas X" → 100% em X.
 * Mantém a soma em 100 e recalcula os valores.
 */
export function applyContributionContext(
  items: MapItem[],
  amount: number,
  context: string,
): MapItem[] {
  const text = normalizeText(context);
  if (!text || !items.length) return items;
  const result: MapItem[] = items.map((item) => ({ ...item }));

  // "só/apenas X": única classe citada fica com tudo.
  const onlyMatch = /(^|\s)(so|apenas|somente)(\s|$)/.test(text);
  if (onlyMatch) {
    const types = mentionedTypes(text);
    if (types.length === 1 && result.some((item) => item.type === types[0])) {
      for (const item of result) {
        item.pct = item.type === types[0] ? 100 : 0;
        item.amount = item.type === types[0] ? amount : 0;
      }
      return result;
    }
  }

  // "nada de X", "sem X", "não X": zera e redistribui proporcionalmente.
  const zero = new Set<string>();
  for (const [type, synonyms] of Object.entries(TYPE_SYNONYMS)) {
    if (synonyms.some((syn) => new RegExp(`(nada de|sem|nao)\\s+${syn}`).test(text))) zero.add(type);
  }
  if (zero.size && result.some((item) => zero.has(item.type))) {
    const remaining = result.filter((item) => !zero.has(item.type));
    const remainingSum = remaining.reduce((acc, item) => acc + item.pct, 0);
    for (const item of result) {
      item.pct = zero.has(item.type) || remainingSum <= 0 ? 0 : (item.pct / remainingSum) * 100;
      item.pct = Math.round(item.pct * 100) / 100;
      item.amount = round2((item.pct / 100) * amount);
    }
  }

  // "priorize X": dobra o peso (respeitando o total de 100).
  const boost = new Set<string>();
  for (const [type, synonyms] of Object.entries(TYPE_SYNONYMS)) {
    if (synonyms.some((syn) => new RegExp(`(priorize|prioridade|mais)\\s+${syn}`).test(text))) {
      boost.add(type);
    }
  }
  if (boost.size) {
    const totalPct = result.reduce((acc, item) => acc + item.pct, 0);
    for (const item of result) {
      if (boost.has(item.type) && item.pct > 0) item.pct = round2(Math.min(100, item.pct * 2));
    }
    // Renormaliza mantendo proporção dos demais.
    const newTotal = result.reduce((acc, item) => acc + item.pct, 0);
    if (newTotal > 100 && totalPct > 0) {
      const factor = 100 / newTotal;
      for (const item of result) {
        item.pct = round2(item.pct * factor);
        item.amount = round2((item.pct / 100) * amount);
      }
    }
  }

  return result;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
