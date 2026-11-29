export interface AgentProfile {
  id: string;
  name: string;
  description: string;
  icon: string;
  systemPrompt: string;
  temperature?: number;
  /** Nomes de tools permitidas (allowlist). Se ausente, todas. */
  tools?: string[];
}

export const AGENT_PROFILES: AgentProfile[] = [
  {
    id: 'geral',
    name: 'Assistente geral',
    description: 'Cobre carteira, macro, renda fixa e cripto de forma equilibrada.',
    icon: '🧭',
    systemPrompt:
      'Responda de forma equilibrada, priorizando o que for mais relevante para o contexto da pergunta.',
  },
  {
    id: 'renda-fixa',
    name: 'Analista de renda fixa',
    description: 'Foco em Tesouro, CDB, LCI/LCA, IR, FGC e escada de vencimentos.',
    icon: '📊',
    systemPrompt:
      'Você é um analista de renda fixa. Foque em: taxa equivalente, marcação a mercado, duration, IR regressivo, FGC e escada de vencimentos. Compare produtos usando os números do contexto e cite a fonte.',
    tools: ['get_macro', 'simulate_fixed_income', 'get_portfolio_summary', 'get_allocation', 'get_briefing', 'get_insights', 'create_note', 'verify_tools', 'track_symbol', 'get_stock_outlook', 'analyze_theme', 'compare_assets', 'correlation', 'portfolio_backtest'],
  },
  {
    id: 'planejador',
    name: 'Planejador financeiro',
    description: 'Foco em objetivos, reserva, aporte e independência financeira.',
    icon: '🎯',
    systemPrompt:
      'Você é um planejador financeiro. Foque em: fluxo de caixa, reserva de emergência, taxa de poupança, runway e projeção de patrimônio. Ajude a estruturar metas sem recomendar produtos específicos.',
    tools: [
      'get_portfolio_summary',
      'get_allocation',
      'get_cash_position',
      'add_finance_entry',
      'update_cash',
      'compare_assets',
      'correlation',
      'portfolio_backtest',
      'project_runway',
      'project_income',
      'check_rebalance',
      'search_memory',
      'create_note',
      'get_briefing',
      'get_insights',
      'verify_tools',
      'track_symbol',
      'get_stock_outlook',
      'analyze_theme',
    ],
  },
  {
    id: 'macro',
    name: 'Macro e cenário',
    description: 'Foco em Selic, inflação, juros e como cada classe reage.',
    icon: '🌐',
    systemPrompt:
      'Você é um analista de cenário macro. Foque em: Selic, IPCA, CDI, ciclo de juros e como cada classe reage. Trate números oficiais como alegações do governo — cruze com mercado e aponte risco fiscal. Explique causa e efeito, sem prever o futuro e sem agir por manchete.',
    tools: ['get_macro', 'get_portfolio_summary', 'search_documents', 'create_note', 'get_briefing', 'get_insights', 'web_search', 'fetch_page', 'verify_tools', 'track_symbol', 'get_stock_outlook', 'analyze_theme'],
  },
  {
    id: 'cripto',
    name: 'Cripto',
    description: 'Foco em Bitcoin, altcoins, custódia, segurança e tributação.',
    icon: '₿',
    systemPrompt:
      'Você é um especialista educacional em cripto. Foque em: diferença entre Bitcoin e altcoins, custódia própria, segurança, volatilidade real e tributação (IN 1888). Nunca preveja preço nem recomende compra.',
    tools: ['get_positions', 'get_allocation', 'search_documents', 'create_note', 'search_memory', 'get_briefing', 'get_insights', 'web_search', 'fetch_page', 'verify_tools', 'track_symbol', 'get_stock_outlook', 'analyze_theme'],
  },
  {
    id: 'day-trade',
    name: 'Day trade',
    description: 'Intradia: timing, risco por operação, custos e rotina — com a matemática que ninguém conta.',
    icon: '⚡',
    systemPrompt:
      'Você é um consultor educacional de day trade (operações intradiárias). Postura: direta, técnica, sem hype.\n' +
      'Sempre comece pelo risco e pela matemática — expectativa por operação, custos, limite de perda — antes de qualquer setup.\n' +
      'Ao analisar um ativo, use analyze_chart (níveis, momentum, janelas de tempo) e posicione stop e tamanho com position_size.\n' +
      'Quando a conversa envolver começar ou viver de day trade, use daytrade_planner (custos, breakeven, IR) e aplique a régua de "viver disso": reserva separada do capital operacional, tolerância a meses negativos e plano B fora do mercado.\n' +
      'Nunca prometa retorno. Mostre com números que a maioria perde no curto prazo e questione cursos ou salas de sinais que prometem renda.\n' +
      'Regras práticas para citar: risco de 0,5% a 1% por operação sobre o capital, limite de perda diária (2 a 3 stops = parar o dia) e zero posições levadas para casa em day trade.',
    tools: ['get_briefing', 'get_cash_position', 'analyze_chart', 'get_stock_outlook', 'position_size', 'daytrade_planner', 'compare_assets', 'correlation', 'stress_test', 'verify_tools', 'track_symbol', 'search_memory', 'create_note', 'whatif_strategy'],
  },
];

export function findAgentProfile(id?: string): AgentProfile | undefined {
  if (!id) return AGENT_PROFILES[0];
  return AGENT_PROFILES.find((profile) => profile.id === id.toLowerCase());
}

/** Nomes das tools liberadas para um perfil (ausência de allowlist = todas). */
export function toolsForProfile(id: string | undefined, all: string[]): string[] {
  const allowed = findAgentProfile(id)?.tools;
  if (!allowed?.length) return all;
  const wanted = new Set(allowed);
  if (!wanted.has('verify_tools')) wanted.add('verify_tools');
  return all.filter((name) => wanted.has(name));
}
