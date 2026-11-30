# 22 — Interface do Compendium: resumo da implementação

Documento de referência de **como a interface foi construída** — decisões, fluxo, padrões de
código, telas, contratos e o caminho desktop. Serve como guia para replicar o modelo em outros
projetos.

## 1. Visão geral

A interface é uma **SPA Angular 20** (standalone components + signals) com **PrimeNG 20 (Aura)** e
**ECharts lazy**, servida pelo **próprio NestJS** na mesma origem da API. O conteúdo é Markdown
versionado no repositório; o estado do aluno (progresso/objetivos) e as configurações ficam em
**SQLite** via Prisma.

```
┌──────────────────────────────┐        HTTP /api         ┌──────────────────────────────┐
│  Angular (SPA)               │  �──────────────────────>  │  NestJS                      │
│  catálogo · aula · métricas  │  <──────────────────────  │  catalog · documents         │
│  objetivos · notas · tutor   │                           │  tutor · obsidian · backup   │
│  árvore · backup             │                           │  Prisma + SQLite             │
└──────────────────────────────┘                           └──────────────────────────────┘
```

### Interface leve (bundle)

| Métrica | Antes | Depois |
|---|---|---|
| Bundle inicial (raw) | 3,06 MB | **637 KB** (−80%) |
| Transfer inicial (gzip) | 699 KB | **151 KB** |
| ECharts (1,14 MB) | no boot | dynamic import no 1º gráfico |
| marked + highlight.js (247 KB) | no boot | lazy (aula/notas) |
| Bootstrap do acervo | tudo eager | shell + PrimeNG essencial |

Como foi feito:
1. **Rotas 100% lazy** (`loadComponent`): cada tela é um chunk próprio — acervo
   (catalog/course/lesson/progress/goals/tree), notas, tutor e backup carregam sob demanda.
2. **ECharts por `NGX_ECHARTS_CONFIG` com dynamic import** (`echarts: () => import('echarts')`)
   no lugar de `provideEchartsCore` com a lib inteira no `app.config` — a lib só baixa quando
   o primeiro gráfico aparece.
3. **Shell enxuto**: menu apenas com Aprendizado + Backup, sem workspace, notificações ou
   seletor de conta — o produto é local-first e abre direto no acervo.
4. Redirect raiz passou a `/app/catalog` (o Compendium abre no acervo, não no overview).
5. Budget corrigido (`950kB` warning / `1,2MB` error) e warnings NG8113 zerados.

- **Web/dev:** `ng serve` (4200) com proxy `/api` → `localhost:3000`.
- **Produção/desktop:** NestJS serve o build Angular em `/` e a API em `/api` (mesma origem).
- **Desktop:** shell Tauri carrega a URL do NestJS (único caminho desktop; ver docs/23-migracao-nativa.md).

## 2. Decisões que moldaram a interface

| Decisão | Por quê |
|---|---|
| **Rotas lazy (loadComponent)** | bundle inicial 637 KB: cada tela é um chunk sob demanda |
| **ECharts via dynamic import** | 1,14 MB fora do boot; só o primeiro gráfico baixa a lib |
| **API relativa (`/api`)** | mesma origem no desktop/PWA, sem CORS, service worker consegue cachear |
| **NestJS serve a UI** | um único processo/porta no desktop; simplifica o shell e o PWA |
| **Conteúdo em Markdown** | clonar o repo entrega o acervo; editar aula = editar `.md` |
| **Signals + standalone** | estado local simples, sem NgRx para telas de leitura |
| **PrimeNG + CSS global** | componentes prontos (Card, Button, Tag) + identidade visual própria |
| **Markdown sanitizado** | `marked` + `highlight.js` + `DOMPurify` (conteúdo é confiável, mas sanitizar é regra) — lazy junto das telas que usam |
| **PWA** | instalação e cache do shell; catálogo same-origin |
| **Tauri no desktop** | remove o Chromium do shell; mantém Angular/NestJS |

## 3. Estrutura do front

```
front/src/app/
├── core/
│   ├── api.service.ts          # get/post/patch/put/delete/blob
│   ├── api.config.ts           # API_BASE_URL = '/api'
│   ├── catalog.types.ts        # contratos do acervo/progresso/objetivos/árvore
│   ├── desk-preset.ts          # tema PrimeNG (Polymarket Desk)
│   └── auth.service.ts         # legado de contas (o produto não usa login)
├── shared/
│   ├── markdown.pipe.ts        # marked + marked-highlight + DOMPurify
│   ├── mermaid.directive.ts    # diagramas Mermaid (import sob demanda)
│   ├── tutor-chat.component.ts # chat do tutor reutilizado na aula
│   └── charts/                 # tema e gráfico de progresso (ECharts)
├── pages/
│   ├── catalog/                # catalog, course, lesson, tree, progress, goals
│   ├── study-notes/            # notas, Mermaid, IA e Obsidian
│   ├── tutor/                  # chat, diagramas e provedor de IA
│   ├── backup/                 # configuração e histórico do SQLite
│   ├── shell/                  # layout, sidebar, topbar, tema
│   └── ...                     # telas legadas da base (fora do roteamento)
├── app.routes.ts
├── app.config.ts               # providers, PrimeNG, ECharts, service worker
└── styles.scss                 # design system + tema desk + telas
```

## 4. Layout e design system

O shell (`pages/shell/shell.component.ts`) mantém:

- **Sidebar** com os grupos `Aprendizado` (catálogo, árvore, progresso, objetivos, notas,
  tutor) e `Sistema` (backup), além do botão de tema.
- **Topbar** (mobile) com drawer e alternância claro/escuro.
- **Tema** por classe `.app-dark` no `html/body`; variáveis CSS em `styles.scss`
  (`--bg`, `--surface`, `--border`, `--primary`, `--success`, `--danger`).
- **Componentes visuais**: `.card`, `.cards`, `.page-title`, `.page-sub`, `.progress`,
  `.track-head`, `.table-wrap`, `.alert`, `.badge`.
- **Responsivo**: grid de cards `auto-fit/minmax`, sidebar fixa no desktop e drawer no mobile.

### 4.1 Tema desk (Polymarket Desk)

O produto usa a linguagem visual do guia `estilo-polymarket-desk-guia`:

- **Escuro por padrão**, com toggle para o claro. O `index.html` aplica `.app-dark` antes da
  primeira pintura para não piscar branco; a preferência fica em `compendium.theme`.
- Tokens `--desk-*` em `styles.scss` (`#070b12`, `#0e1622`, `#223047`, verde `#22c55e`) e
  `DeskPreset` (`core/desk-preset.ts`) sobre o Aura do PrimeNG.
- Título de página com marcador verde, rótulos de seção em caixa alta, números em mono com
  `tabular-nums`, cards com borda 1px e gradiente sutil.
- Gráficos ECharts com eixos/grid/tooltip escuros e séries na paleta do desk; Mermaid com
  `themeVariables` escuras.
- O tema claro continua funcional; o contraste do botão verde usa texto `#04110a`.

A navegação de aprendizado ficou assim:

```ts
{
  title: 'Aprendizado',
  items: [
    { path: '/app/catalog', label: 'Aprender', icon: 'pi-book' },
    { path: '/app/tree', label: 'Árvore de conteúdos', icon: 'pi-sitemap' },
    { path: '/app/progress', label: 'Progresso', icon: 'pi-chart-line' },
    { path: '/app/goals', label: 'Objetivos', icon: 'pi-flag' },
    { path: '/app/study-notes', label: 'Notas de estudo', icon: 'pi-pencil' },
    { path: '/app/tutor', label: 'Tutor IA', icon: 'pi-sparkles' },
  ],
},
{
  title: 'Sistema',
  items: [{ path: '/app/backup', label: 'Backup', icon: 'pi-database' }],
}
```

## 5. Telas implementadas

### 5.1 Catálogo — `/app/catalog`

- Busca instantânea com debounce de 250 ms (`/api/catalog/search`).
- “Continuar de onde parou” (primeira aula incompleta).
- Cards de resumo: aulas concluídas, minutos, sequência, cursos.
- Categorias → cursos com barra de progresso e “Abrir curso”.
- Estados de loading e vazio.

### 5.2 Curso — `/app/catalog/:category/:course`

- Breadcrumb e metadados do curso (tagline, descrição, objetivos).
- Progresso do curso e “Continuar curso”.
- Lista de aulas com status (`concluída`, `exercício ok`, tentativas), nível e minutos.

### 5.3 Aula — `/app/catalog/:category/:course/:lessonId`

- Renderização do corpo Markdown com `MarkdownPipe`.
- Objetivos, exercício (quiz/choices ou resposta livre), feedback e “Concluir aula”.
- Navegação anterior/próxima e posição na trilha.
- Fontes/atribuição no rodapé.
- Exercícios com gabarito são corrigidos; exercícios de análise registram a resposta e
  orientam a comparação com a teoria.

### 5.4 Árvore — `/app/tree`

- Navegação em **drill-down**: categoria → curso → aula, um nível de cada vez.
- **Coluna esquerda persistente** com a árvore de categorias/cursos, expansão e item ativo.
- Estado nos **query params** (`?category=programacao&course=python`): deep link, histórico do
  navegador e breadcrumb global em sincronia.
- **Breadcrumb global no topo do shell** (Acervo → categoria → curso → aula) com **botão de
  voltar para o nível anterior**: aula → curso → categoria → raiz.
- Busca global por categoria, curso ou aula, sem acento (ex.: `programacao` acha “Programação”),
  com resultados em lista e tipo do item.
- “Continuar estudando” retoma o curso com maior progresso que ainda tenha aula pendente.
- Categorias e cursos com progresso aparecem primeiro; os intocados mantêm a ordem do acervo.
- Também existe `content/TREE.md` gerado por `scripts/build-tree.mjs` para leitura no repo.

### 5.5 Progresso — `/app/progress`

- Cards: aulas concluídas, tempo estudado, sequência e objetivos.
- **ECharts**: barras por categoria e linha das conclusões dos últimos 30 dias.
- Lista por curso com barra de progresso e atalho.
- Resumo dos objetivos com status (em andamento/concluído/atrasado).

### 5.6 Objetivos — `/app/goals`

- CRUD de metas com `kind`: `lessons`, `minutes`, `course`, `streak`.
- Campos: título, meta, curso (opcional/obrigatório para `course`), prazo.
- Progresso calculado no backend (`current`, `percent`, `done`, `overdue`, `daysLeft`).
- Edição inline (carrega no formulário) e exclusão com confirmação.

### 5.7 Backup — `/app/backup`

- Status (ativo/desativado), último backup, próximo, caminho do SQLite.
- Configuração: diretório, frequência (diário/semanal), retenção.
- “Fazer backup agora” e lista dos arquivos no destino.
- Erros do último backup e instruções de restauração.

### 5.8 Notas de estudo — `/app/study-notes`

- Editor Markdown com prévia, vínculo com aula (`aula:<id>`), tags e lista de notas.
- **Obsidian**: vault, subpasta, salvar e sincronizar.
- Ações de IA: resumir nota e gerar diagrama.
- Mermaid renderizado na prévia.

### 5.9 Tutor IA — `/app/tutor`

- Chat com contexto de uma aula (ou pergunta livre).
- Geração de diagramas Mermaid.
- Configuração do provedor (API key, modelo, base URL, testar conexão).
- O mesmo componente aparece no card **Tutor IA** da aula, com “Salvar nota”.

## 6. Padrões de código do front

- **Componentes standalone** com `imports` explícitos (CardModule, ButtonModule, TagModule…).
- **Signals** para estado (`signal`, `computed`) e `inject()` para dependências.
- **Template inline** (padrão do projeto), com control flow `@if/@for/@empty`.
- **ApiService** centraliza HTTP; tipos em `core/*.types.ts`.
- **Sem NgRx** para as telas de leitura: o estado é local e recarregado por chamadas.
- **Navegação por `Router`**; params de rota observados (`paramMap.subscribe`) para recarregar
  ao trocar de curso/aula.
- **Feedback**: `loading`, `error`, `message` como signals; botões com `[loading]`.
- **Formatação**: `Intl.NumberFormat('pt-BR')` para dinheiro; helpers de tamanho/data no backup.

## 7. Markdown, código e exercícios

`front/src/app/shared/markdown.pipe.ts`:

```ts
const markdown = new Marked({ breaks: true, gfm: true }).use(
  markedHighlight({
    emptyLangClass: 'hljs',
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language }).value;
    },
  }),
);

transform(value) {
  const html = markdown.parse(value || '') as string;
  return sanitizer.bypassSecurityTrustHtml(DOMPurify.sanitize(html));
}
```

- `highlight.js/lib/common` mantém o bundle controlado.
- Tema `github.css` + overrides no `.app-dark`.
- O mesmo pipe é usado nas notas, no tutor e nas aulas.
- O CSS de `.lesson-body` cobre títulos, listas, `pre/code`, blockquote e tabelas.

## 8. Dados e contratos

### Modelo (Prisma/SQLite)

| Modelo | Papel |
|---|---|
| `LessonProgress` | `tenantId + lessonId`, tentativas, acerto, `completedAt` |
| `LearningGoal` | objetivo por tenant (`kind`, `target`, `courseId`, `deadline`) |
| `AppSetting` | configuração global chave/valor (backup etc.) |

### Endpoints usados pela interface

| Área | Rotas |
|---|---|
| Catálogo | `GET /api/catalog/home`, `/categories`, `/tree`, `/search`, `/courses/:cat/:curso` |
| Aula | `GET /api/catalog/lessons/:id`, `POST /lessons/:id/complete`, `POST /lessons/:id/answer` |
| Métricas | `GET /api/catalog/metrics` |
| Objetivos | `GET/POST /api/catalog/goals`, `PATCH/DELETE /api/catalog/goals/:id` |
| Backup | `GET/PUT /api/backup/settings`, `POST /api/backup/run`, `GET /api/backup/files` |

O backend calcula percentuais/streak/objetivos na leitura, então a UI não mantém estado
derivado duplicado.

## 9. Fluxo de uma aula (ponta a ponta)

1. Usuário abre `/app/catalog/programacao/python/py-intro`.
2. `LessonComponent` chama `GET /api/catalog/lessons/py-intro`.
3. `CatalogController` → `CatalogService` → `ContentLoader` (índice em memória) + Prisma
   (`LessonProgress`).
4. Resposta inclui `body` Markdown, exercício, navegação e progresso.
5. `MarkdownPipe` renderiza + sanitiza + colore código.
6. “Corrigir” → `POST /lessons/py-intro/answer`; “Concluir” → `POST /lessons/py-intro/complete`.
7. `LessonProgress` é atualizado; `metrics`/`home` passam a refletir o novo estado.

## 10. PWA e offline

- `front/public/manifest.webmanifest` (nome, pt-BR, standalone, ícones, theme-color).
- `app.config.ts` registra `ngsw-worker.js` com `registerWhenStable:30000`.
- `ngsw-config.json`: prefetch do app shell/CSS/JS e assets; `dataGroup` para
  `/api/catalog/**` (performance, 1h). Com a API same-origin, o cache funciona.
- O modo “offline” do produto é **local-first**: conteúdo no repo, SQLite na máquina, API local.
- O service worker registra após o app estabilizar (~30 s por padrão).
- No **desktop** (porta 9778), o service worker é **desregistrado/desativado**
  (`isDesktopSidecar` em `app.config.ts`) para não servir uma UI antiga; o PWA continua no app web.

## 11. Desktop (Tauri)

### Tauri (`desktop-tauri/`)

- Shell Rust cria a janela **depois** de `GET /api/health` responder.
- Carrega `http://127.0.0.1:9778` (UI + API na mesma origem).
- Sidecar NestJS **lite** (`back/dist-lite`) com `DATABASE_URL`, `CONTENT_DIR`, `UI_DIR`,
  `BACKUP_DIR` (o lite força o modo local, sem login); carrega acervo, notas, backup, tutor e Obsidian, com o SDK
  da OpenAI e `pdf-parse` **sob demanda**.
- Dados em `~/.config/Compendium/`; `template.db` copiado no 1º boot.
- Instância única via plugin; tray atrás da feature `tray` (requer `libayatana-appindicator3`).
- Validação: `cargo check` + `tauri dev` (sidecar health 200, UI servida, 209 aulas).

### Medição (dev)

| Componente | RSS |
|---|---|
| WebKit do Tauri | ~380 MB |
| Sidecar lite (`dist-lite`) | ~137 MB (140.636 KB, SDK/PDF sob demanda) |

O WebKit do sistema domina o custo; o sidecar lite fica em ~137 MB. O backend completo (~493 MB)
permanece como código legado da base e só sobe manualmente (`npm run start:prod:full`); o produto —
web e desktop — roda o lite.

## 12. Build e execução

### Web/dev

```bash
./scripts/install.sh    # dependências + acervo + banco + build lite
./scripts/up.sh          # API lite 3000 + Angular 4200 (proxy /api)
```

### Desktop Tauri

```bash
./scripts/build-tauri.sh
cd desktop-tauri && npm run dev
```

### Build de produção

```bash
cd front && npm run build          # dist/front/browser
cd back && npm run build:lite      # dist-lite (backend do produto: web + desktop)
cd back && npm run build           # dist/main (legado da base, opcional)
node scripts/build-content.mjs     # content/index.json
node scripts/build-tree.mjs        # content/TREE.md
```

## 13. Validação realizada

- **Backend:** 191 testes (31 suítes), incluindo catálogo, árvore, objetivos, backup, tutor e
  Obsidian.
- **Frontend:** build Angular verde — com warnings de CommonJS das dependências do Mermaid, sem
  erros; validação no navegador: acervo (catálogo → aula com markdown/highlight), progresso
  (ECharts lazy), notas (prévia Mermaid), tutor (provedor) e Obsidian (sync) — zero erros de
  console.
- **Acervo:** 23 categorias / 66 cursos / 209 aulas válidos (`build-content --check`).
- **Navegador:** catálogo, curso, aula, quiz, árvore, progresso, objetivos, notas, tutor e backup
  validados; highlight (`hljs language-python`) e Mermaid (SVG) funcionando; zero erros de
  console.
- **Navegação do produto:** shell apenas com Aprendizado + Backup; as rotas de investimento foram
  removidas e `/api/prediction/*` responde 404 no lite (verificado em Chrome headless).
- **Sem login:** mesmo com `AUTH_ENABLED=true` no ambiente, o lite sobe em modo local
  (`/api/health` → `authEnabled:false`) e `/app/login` cai direto no catálogo.
- **Tema desk:** dark e light verificados em Chrome headless; botão primário verde com texto
  `#04110a`, cards `#0e1622`, marcador de título verde e gráficos escuros.
- **Árvore de conteúdos:** drill-down categoria → curso → aula, coluna de navegação, busca sem
  acento (`variaveis`, `programacao`) e layout mobile em 390px sem overflow; breadcrumb global com
  voltar por nível (aula → curso → categoria → raiz) e “Continuar estudando” priorizando o curso
  com progresso.
- **Desktop:** `cargo check` + `tauri dev` (sidecar lite health 200, UI servida, 209 aulas).

## 14. Decisões e trade-offs

| Decisão | Ganho | Custo |
|---|---|---|
| Same-origin (`/api`) | PWA/cache, sem CORS, desktop simples | dev precisa de proxy |
| NestJS serve a UI | um processo/porta | build do Angular precisa existir |
| Conteúdo em Markdown | offline/clonável, edição simples | pipeline de índice |
| Signals sem NgRx | menos boilerplate | estado global limitado |
| Tauri | shell leve, WebView do sistema | Rust + WebKitGTK no Linux |
| Sidecar lite | ~137 MB, foco no aprendizado | sem os módulos de investimento |
| IA/PDF lazy | sidecar leve no boot | primeira chamada paga o carregamento |

## 15. Checklist para replicar em outro projeto

1. SPA chamando API por **URL relativa** (`/api`).
2. Backend servindo o build da SPA com **fallback de rotas** (exceto `/api`).
3. Proxy de dev (`proxy.conf.json`) para o backend.
4. Design system em CSS variables + tema claro/escuro.
5. Pipe de Markdown com highlight + sanitização.
6. Contratos de API em `core/*.types.ts`.
7. PWA: manifest + `ngsw-config.json` + `provideServiceWorker`.
8. Shell desktop (Tauri) que espera healthcheck e carrega a URL same-origin.
9. Dados no `userData`/config do usuário + `template.db` no 1º boot.
10. Backup do SQLite com `VACUUM INTO`, retenção e cron.

## 16. Mapa de arquivos-chave

| Arquivo | Papel |
|---|---|
| `front/src/app/core/api.config.ts` | `/api` relativo |
| `front/src/app/core/api.service.ts` | HTTP tipado |
| `front/src/app/core/catalog.types.ts` | contratos do acervo |
| `front/src/app/shared/markdown.pipe.ts` | Markdown + highlight + DOMPurify |
| `front/src/app/pages/catalog/*` | catálogo, curso, aula, árvore, progresso, objetivos |
| `front/src/app/pages/study-notes/*` | notas, Mermaid, IA e Obsidian |
| `front/src/app/pages/tutor/*` | tutor, chat e provedor |
| `front/src/app/shared/mermaid.directive.ts` | render Mermaid |
| `front/src/app/shared/tutor-chat.component.ts` | chat do tutor |
| `front/src/app/pages/backup/*` | configuração do backup |
| `front/src/app/pages/shell/*` | layout, nav, tema |
| `front/src/styles.scss` | design system + estilos |
| `front/ngsw-config.json` | cache do PWA |
| `back/src/main.ts` | UI estática + SPA fallback |
| `back/src/modules/catalog/*` | conteúdo, busca, progresso, métricas, objetivos |
| `back/src/modules/backup/*` | snapshot SQLite, cron, retenção |
| `back/src/modules/tutor/*` | chat/diagrama com contexto da aula |
| `back/src/modules/obsidian/*` | exportação das notas para o vault |
| `back/prisma/schema.prisma` | `LessonProgress`, `LearningGoal`, `AppSetting` |
| `desktop-tauri/src-tauri/src/main.rs` | shell Tauri + sidecar |
| `docs/16-acervo.md` | conteúdo e pipeline |
| `docs/19-backup.md` | backup |
| `docs/21-tauri.md` | desktop Tauri |
| `docs/23-migracao-nativa.md` | migração nativa: fim do shell legado, sidecar lite |
| `docs/24-tutor-notas-obsidian.md` | tutor, notas, Mermaid e Obsidian |

## 17. Limitações e próximos passos

- Empacotamento Tauri (`AppImage`/`deb`) e auto-update.
- Tray com `libayatana-appindicator3` (feature `tray`).
- Testar WebKitGTK em telas/temas com PrimeNG/ECharts.
- Importar notas do Obsidian (hoje só exporta).
- Streaming no tutor e busca semântica/embeddings.
