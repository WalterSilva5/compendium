# Compendium

Plataforma de aprendizado **offline-first**: todo o acervo de cursos e aulas é versionado em Markdown no repositório — clonar o projeto entrega o conteúdo inteiro, sem internet, sem banco de conteúdo e sem serviço externo. Tem catálogo por categorias, busca instantânea, leitor de aulas, exercícios, progresso por aula/curso, métricas e objetivos do aluno.

> O módulo de investimentos (carteira, macro, agente de IA) continua disponível como vertical do produto, e a trilha de investimentos é o primeiro acervo completo (57 aulas autorais).

## Funcionalidades

### Aprendizado (acervo offline)

- **Acervo versionado:** `content/**/*.md` — **23 categorias, 54 cursos e 157 aulas** (investimentos, programação, web, banco de dados, ciência da computação, Java/Spring, DevOps, qualidade, mobile, ML e mais 13 grupos).
- **Catálogo** por categoria → curso → aula, com progresso e "continuar de onde parou".
- **Árvore de conteúdos** (`/app/tree`): hierarquia completa com filtro e atalho para qualquer aula.
- **Busca offline** no título, resumo, objetivos e corpo das aulas (sem serviço externo).
- **Leitor de aula** em Markdown, com objetivos, seções, exercício corrigido e navegação anterior/próxima.
- **Progresso:** conclusão por aula, percentual por curso/categoria, minutos estudados e sequência (streak).
- **Métricas:** painel com gráficos de progresso por categoria e conclusões dos últimos 30 dias.
- **Objetivos:** metas de aulas/minutos/conclusão de curso/sequência, com prazo e progresso automático.
- **Conteúdo como arquivo:** adicionar aula = criar um `.md` e rodar `node scripts/build-content.mjs`.
- **Tutor IA:** chat com contexto da aula, resumos e diagramas Mermaid; provedor OpenAI-compat configurável (`/app/tutor`).
- **Notas de estudo:** Markdown com vínculo à aula, diagramas Mermaid e ações de IA (`/app/study-notes`).
- **Obsidian:** exporta as notas para o vault (subpasta configurável, frontmatter e proteção contra sobrescrita).
- **PWA:** instalável, com manifest, service worker e cache do app shell.

### Plataforma

- **Multi-tenant** com papéis (`OWNER/ADMIN/MEMBER/VIEWER`) e isolamento testado.
- **Empresas (PJ):** crie e vincule empresas à mesma conta; gerencie PF e PJ trocando de workspace (cada um com carteira e extratos próprios).
- **Auth:** e-mail/senha (Argon2), Google OAuth, JWT + refresh rotativo, **2FA (TOTP)**, troca e reset de senha.
- **Admin** (`ADMIN_EMAILS`): visão geral, usuários e uso de IA.
- **Hardening:** Helmet, rate limit global e no login/registro, CORS configurável, chaves criptografadas.
- **Backup:** snapshot consistente do SQLite para um diretório configurável, com cron diário/semanal e retenção (tela `/app/backup`).

### Investimentos

- **Carteira:** ativos, contas, transações, posições, alocação e resumo.
- **Renda fixa:** simulação e comparação CDB/LCI/LCA/Tesouro com IR/isenção.
- **Macro:** Selic, IPCA e CDI via BCB (cache).
- **Cotações:** B3 (brapi) e cripto (CoinGecko), atualização manual e agendada.
- **Câmbio e ouro:** USD/BRL, EUR/BRL, GBP/BRL (AwesomeAPI) e ouro (gold-api) com conversão para BRL.
- **Análise:** runway, projeção de patrimônio e rebalanceamento.
- **Tracking de ações:** gráfico único (preço, MM20/MM50, suportes/resistências), RSI, volatilidade, resumo com perspectiva e ganho/risco.
- **Vidente de dicas:** análise geral — varre o universo, identifica o padrão atual de cada papel e ranqueia pelo histórico desse padrão (acerto e retorno em 10/20 pregões), com comparação entre padrões.
- **Aprendizado:** registra os sinais que o app gera, mede o acerto depois de ~14 dias e calibra o score pelas regras que mais acertam.
- **Descobertas:** varre um universo curado (B3, EUA e cripto), pontua técnica + ganho/risco + histórico do padrão e mantém a watchlist (cron semanal + manual).
- **Alertas** de alocação e macro.
- **Extratos bancários:** importação de **OFX/CSV/PDF** (upload ou colar) com categorização automática, entradas, saídas, saldo, resumo por categoria e **conciliação com a carteira**.
- **Importação CSV** e **relatórios CSV/PDF**.

### Agente de IA

- **Multi-provedor** (OpenCode padrão, OpenAI, OpenRouter, Groq, DeepSeek, Mistral, Together, Gemini, LM Studio, Ollama).
- **Tools determinísticas** (carteira, macro, renda fixa, notas, memória, análise) com **citação de fonte e data**.
- **Streaming (SSE)** token a token, com fallback.
- **Perfis de agente** (geral, renda fixa, planejador, macro, cripto, day trade) — cada um com prompt e ferramentas próprios.
- **Memória do agente** (`remember`/`search_memory`) e **notas** (`search_documents`).
- **Insights periódicos**: dicas geradas por IA a partir de **notícias (RSS, com tier de confiabilidade e ceticismo de mídia)** + **indicadores (Selic/IPCA/CDI)** + **carteira**, com painel dedicado, **filtro por categoria**, **badge de não lidos** e **digest por e-mail**.
- **Radar de oportunidades**: analisa narrativas (IA, cripto, metaverso, NFTs, chips, energia…) com **atenção, hype risk, estágio do ciclo, riscos, sinais de confirmação/invalidação e regras de saída** — sem recomendar compra/venda.
- **Radar contrário**: varre o universo + carteira atrás do que **caiu e dá sinal de virada** (RSI em sobrevenda, suporte próximo, ganho/risco e repique), com nota de reversão — e **simulação "seguindo o agente"** em cada item (backtest mensal de 24 meses com a mesma régua: agente × compra-e-segura × CDI, cache 12h).
- **Ciclo do halving (BTC/ETH)**: dias até o próximo halving (estimado), fase do ciclo e referência histórica dos ciclos anteriores (dias do halving ao topo, drawdown seguinte).
- **Oportunidades de negócio**: usa seu perfil (skills, experiência, formação) para gerar caminhos de negócio com **fit, primeiros passos e validação barata**.
- **Chat global**: widget flutuante em qualquer tela (com atalho para a tela cheia), markdown, parar e raciocínio visível; o agente consulta a leitura técnica de qualquer ticker e **cadastra papéis na watchlist de Descobertas**.
- **Prompts versionados** com avaliação automática (conjunto dourado) e ativação com rollback — o chat usa a versão ativa.
- **Auto-ajuste de prompt (autonomia L5)**: ciclos diários que redigem candidato corrigindo falhas medidas, avaliam e promovem só com margem sobre o baseline; o resultado fica no feed de Insights.
- **Swarm**: segunda-feira roda o ciclo para **todos os perfis em paralelo** (cada agente cuidando do próprio prompt), com relatório único.
- **Análise de imagens no chat**: anexo/paste de imagem; modelo com visão nativa enxerga direto, sem visão usa duas etapas (`AI_VISION_MODEL`) ou OCR local (tesseract) — degrada com elegância.
- **Assistente financeiro**: página **Finanças** cadastra caixa pessoal e da empresa (saldo, reserva, receitas/despesas). O contexto de caixa entra no system prompt de TODA conversa e a ferramenta `get_cash_position` dá detalhes — dicas de aporte passam a respeitar o que existe de caixa (nunca acima do disponível, reserva antes de risco, capital de giro da empresa preservado).
- **Rotina diária** (`/app/daily`): o desk do dia em uma tela — panorama (índices/cripto com variação), oportunidades pela régua do app (Vidente + Radar contrário, com ganho/risco), riscos da carteira (concentração, estresse −30%, correlação dominante), caixa e **plano do dia acionável** (checklist com prioridade e destino no app). Cron dias úteis 8h10 gera sozinho, salva como documento e notifica.
- **Ferramentas de análise combinada no chat**: `compare_assets` (X ou Y, mesma régua), `correlation` (diversificação real), `portfolio_backtest` ("e se eu tivesse investido X%…"), e escritura financeira pelo chat (`add_finance_entry`, `update_cash`).
- **Simulações de prompt por classe**: backtest (`/prompts/sim/*`) mede qual instrução prevê melhor a direção futura por classe de ativo (banco, commodity, tech…) e a vencedora entra no chat automaticamente.
- **Módulo de ensino**: 57 aulas em 11 trilhas (fundamentos, renda fixa, ações, FIIs/fundos, análise técnica avançada, macro e cenário, risco, psicologia, cripto, internacional, **day trade & viver de trading**) — cada aula com nível, tempo estimado, objetivos, 5–6 seções de teoria densa, exemplo ao vivo com dados reais, exercício corrigido na hora, takeaways e navegação anterior/próxima; progresso por trilha, barra de % e botão "continuar de onde parou".
- **Notificações de oportunidades quentes**: sino no app com badge + painel e **notificações do navegador** quando surgir veredito `Oportunidade` ou `Reversão forte` (cron diário de varredura, dedupe por dia).
- **Paper trading (L2)**: propostas com justificativa executadas em carteira simulada, comparadas com CDI; sem dinheiro real.
- Quota mensal, histórico de conversas, passos visíveis e auditoria.

## Stack

- **Back:** NestJS 11 · Prisma 6 · SQLite · Swagger.
- **Front:** Angular 20 · PrimeNG 20 (Aura) · ECharts (ngx-echarts) · primeicons.
- **Desktop:** Tauri v2 (Rust + WebView do sistema) + sidecar NestJS.
- **IA:** OpenAI SDK (adaptador compatible), SSE.
- **Infra:** local-first, sem Docker (SQLite em arquivo).

## Acervo offline

O conteúdo é a fonte de verdade e vive no repositório:

```
content/
├── catalog.json            # taxonomia: categorias → cursos
├── index.json              # gerado por scripts/build-content.mjs (não editar à mão)
├── TREE.md                # árvore legível gerada por scripts/build-tree.mjs
├── investimentos/          # 57 aulas autorais (11 trilhas)
├── programacao/            # Python, C, Go, Rust
├── web/                    # HTML, CSS, JavaScript, TypeScript
├── banco-de-dados/         # SQL, PostgreSQL, modelagem
├── ciencia-da-computacao/  # algoritmos e estruturas de dados
├── java-e-jvm/             # Java e Spring Boot
├── devops/                 # Git e Docker
├── qualidade/              # testes e TDD
├── mobile/                 # Flutter
├── machine-learning/       # fundamentos e Python para dados
├── big-data/               # Hadoop, Spark, Power BI
├── microsoft/              # C#/.NET, Azure
├── xml/                    # XML, XSLT
├── script/                 # Bash, PowerShell
├── mainframe/              # COBOL, JCL
├── telecom/                # 5G, LTE
├── engenharia/             # controle e eletrônica
├── matematica/             # álgebra e estatística
├── soft-skills/            # comunicação
├── gestao/                 # gestão de projetos
├── marketing-digital/      # SEO
├── sap/                    # ABAP
└── latest-tech/            # blockchain e IoT
```

Cada aula é um Markdown com frontmatter (`id`, `category`, `course`, `title`, `level`, `minutes`, `objectives`, `takeaways`, `exercise`, `sources`). Os artefatos são gerados por:

```bash
node scripts/build-content.mjs          # valida e gera content/index.json
node scripts/build-content.mjs --check  # só valida (CI)
node scripts/build-content.mjs --stats  # resumo do acervo
node scripts/build-tree.mjs             # gera content/TREE.md (árvore)
```

O `install.sh` e o `up.sh` já rodam esse passo. A API carrega `content/index.json` em memória no boot (`CatalogModule`), e o site consome `/api/catalog/*`.

## Início rápido

```bash
git clone <url-do-repositorio> && cd compendium
./scripts/install.sh    # instala dependências, cria .env, indexa o acervo, banco e usuários demo
./scripts/up.sh         # sobe API (3000) e front (4200)
```

Pré-requisito: **Node 20+**. Sem Docker — SQLite em arquivo.

### Desktop (Tauri)

O caminho principal agora é o **app desktop Tauri v2**: shell Rust + WebView do sistema + sidecar
NestJS + UI Angular na mesma origem. Dados em `~/.config/Compendium/` (SQLite, backups, log).

```bash
./scripts/build-tauri.sh     # acervo + Angular + NestJS + template do banco + CLI Tauri
cd desktop-tauri && npm run dev
```

Detalhes e empacotamento: [docs/21-tauri.md](docs/21-tauri.md); objetivo e comparativos da
migração nativa em [docs/23-migracao-nativa.md](docs/23-migracao-nativa.md). O caminho
web (`./scripts/up.sh`) continua disponível para headless/desenvolvimento.

Abra **http://localhost:4200** e entre com um dos usuários do seed:

| E-mail | Senha | Perfil |
|---|---|---|
| `admin@compendium.local` | `admin123` | admin (acesso a `/admin`) |
| `demo@compendium.local` | `demo123` | carteira de exemplo (ações, FIIs, ETF, cripto e renda fixa) |

- **API:** http://localhost:3000/api · **Swagger:** http://localhost:3000/api/docs
- O chat precisa de uma chave de IA: configure `OPENCODE_API_KEY` (ou outro provedor) em `back/.env`. Sem chave, o resto do app funciona normalmente.
- `AUTH_ENABLED=false` (padrão no modo local) abre o app sem login; defina `=true` para exigir.

Manualmente, se preferir:

```bash
cd back && cp .env.example .env   # edite segredos e OPENCODE_API_KEY
cd back && npm install && npx prisma db push && npm run seed && npm run build
cd back && nohup node dist/main > /tmp/compendium-api.log 2>&1 &
cd ../front && npm install && npm start -- --host 0.0.0.0
```

## Instalar com um agente de IA

Clone o repositório, abra o agente (OpenCode, Claude Code, Cursor, Copilot…) na pasta e cole:

```text
Instale e rode o projeto Compendium que está nesta pasta:
1. Leia o README.md (seção "Início rápido") e docs/10-api.md para entender a estrutura.
2. Execute ./scripts/install.sh. Se algum passo falhar, diagnostique e corrija antes de seguir.
3. Configure a chave de IA: preencha OPENCODE_API_KEY em back/.env (me pergunte o valor se não tiver).
4. Suba com ./scripts/up.sh e valide: curl http://localhost:3000/api/health deve responder {"status":"ok"}.
5. Me devolva os links do app (4200), da API (3000) e as credenciais de demo.
Regras: não edite código-fonte, não faça commit/push, não exponha chaves. Se algo exigir
decisão minha, pare e pergunte.
```

O agente também é útil depois da instalação: os docs `docs/*.md` descrevem cada módulo e o
`scripts/self-maintenance.sh` roda testes/builds e corrige falhas de forma isolada (worktree,
sem push automático).

## Prints

> Capturas do vertical de investimentos (app web completo). O app desktop lite abre em
> **Aprender** — catálogo, tutor IA, notas, progresso e backup.

| Visão geral | Carteira |
|---|---|
| ![Visão geral](docs/prints/01-visao-geral.jpeg) | ![Carteira](docs/prints/02-carteira.jpeg) |

| Análise (aporte do dia) | Chat do agente |
|---|---|
| ![Análise](docs/prints/03-analise.jpeg) | ![Chat](docs/prints/04-chat.jpeg) |

| Diário | Radar de oportunidades |
|---|---|
| ![Diário](docs/prints/05-diario.jpeg) | ![Radar](docs/prints/06-radar.jpeg) |

| Tracking de ações | Vidente de dicas |
|---|---|
| ![Tracking](docs/prints/07-tracking.jpeg) | ![Vidente](docs/prints/08-vidente.jpeg) |

| Resumo e perspectiva (tracking) | Descobertas |
|---|---|
| ![Resumo](docs/prints/09-tracking-resumo.jpeg) | ![Descobertas](docs/prints/10-descobertas.jpeg) |

| Chat flutuante (global) | Radar — oportunidades em queda |
|---|---|
| ![Chat flutuante](docs/prints/11-chat-flutuante.jpeg) | ![Reversão](docs/prints/12-reversao.jpeg) |

| Ciclo do halving (BTC) | Prompts do agente |
|---|---|
| ![Halving](docs/prints/13-halving.jpeg) | ![Prompts](docs/prints/14-prompts.jpeg) |

| Módulo de ensino (Aprender) | Finanças (caixa PF + PJ) |
|---|---|
| ![Ensino](docs/prints/15-ensino.jpeg) | ![Finanças](docs/prints/16-financas.jpeg) |

| Simulador | Paper trading |
|---|---|
| ![Simulador](docs/prints/17-simulador.jpeg) | ![Paper](docs/prints/18-paper.jpeg) |

| Notificações de oportunidades |
|---|
| ![Notificações](docs/prints/19-notificacoes.jpeg) |

## Estrutura

```
compendium/
├── content/       # acervo em Markdown (catalog.json + index.json + aulas)
├── back/          # API NestJS + Prisma (SQLite em prisma/dev.db)
├── front/         # SPA Angular
├── docs/          # documentação
└── scripts/       # install/up/backup + build-content.mjs
```

## Documentação

| Documento | Conteúdo |
|---|---|
| [Visão geral](docs/00-visao-geral.md) | problema, escopo, princípios, métricas |
| [Arquitetura](docs/01-arquitetura.md) | camadas, multi-tenant, IA, fluxo |
| [Plano de desenvolvimento](docs/02-plano-desenvolvimento.md) | fases, tarefas, critérios de aceite |
| [Módulos](docs/03-modulos.md) | catálogo back/front + status |
| [Modelo de dados](docs/04-modelo-dados.md) | entidades, relações, regras |
| [IA e provedores](docs/05-ia-provedores.md) | registry, roteamento, tools, guardrails |
| [Segurança e LGPD](docs/06-seguranca-lgpd.md) | ameaças, isolamento, privacidade |
| [ADRs](docs/07-adr.md) | decisões arquiteturais |
| [Roadmap](docs/08-roadmap.md) | MVP, beta, pós-MVP |
| [Ambiente local](docs/09-ambiente-local.md) | como rodar, backup |
| [API](docs/10-api.md) | referência de endpoints |
| [Agente de IA](docs/11-agente-de-ia.md) | arquitetura, tools, memória, streaming |
| [Radar de oportunidades](docs/12-oportunidades.md) | narrativas, ciclo de hype, risco e ética |
| [Oportunidades de negócio](docs/13-negocios.md) | perfil profissional, tipos de negócio e geração de ideias |
| [Acervo e aprendizado](docs/16-acervo.md) | conteúdo offline, pipeline, catálogo, métricas e objetivos |
| [Backup do tracking](docs/19-backup.md) | snapshot do SQLite, diretório, cron e restauração |
| [Desktop Tauri](docs/21-tauri.md) | shell Rust, WebView do sistema e template reutilizável |
| [Interface: resumo da implementação](docs/22-interface-implementacao.md) | arquitetura, telas, padrões, PWA e desktop |
| [Tutor IA, notas e Obsidian](docs/24-tutor-notas-obsidian.md) | tutor, notas Markdown, Mermaid e sync com vault |
| [Migração nativa](docs/23-migracao-nativa.md) | fim do shell legado, sidecar lite, comparativos e build |

## Scripts

| Script | O que faz |
|---|---|
| `scripts/up.sh` | Sobe API + front (SQLite, sem Docker) |
| `scripts/backup.sh` | Backup do SQLite `dev.db` (retém 7 dias) |
| `scripts/restore.sh` | Restaura a partir de um `.db` |

## Variáveis principais (`back/.env`)

```env
DATABASE_URL=file:./dev.db
JWT_ACCESS_SECRET=...        JWT_REFRESH_SECRET=...
GOOGLE_CLIENT_ID=...         GOOGLE_CLIENT_SECRET=...
OPENCODE_API_KEY=...         OPENCODE_MODEL=deepseek-v4-pro
AI_ENCRYPTION_KEY=...        AI_MONTHLY_TOKEN_QUOTA=200000
ADMIN_EMAILS=...             CORS_ORIGINS=...
BRAPI_TOKEN=                 ENABLE_CRON=true
```

## Testes

```bash
cd back && npm test   # 10 testes: renda fixa, isolamento multi-tenant, projeção
```

## Próximo

- Perfis de agente (prompts/tools por papel).
- RAG com embeddings (hoje é busca textual).
- Moedas múltiplas e cotações internacionais.
- Exposição a usuários externos (túnel/TLS, backup agendado, termos/privacidade).
