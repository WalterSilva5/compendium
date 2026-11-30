# Compendium

Plataforma de aprendizado **offline-first**: o acervo inteiro (cursos, aulas e exercícios) é
versionado em Markdown no repositório — clonar o projeto entrega o conteúdo, sem internet e sem
serviço externo. Inclui catálogo, busca, leitor de aulas, progresso, metas, **notas**, **tutor
de IA**, **diagramas Mermaid** e **vínculo com o Obsidian**.

> O `wsi-invest-ai` foi usado apenas como **base de código** (auth, multi-tenant, Prisma/SQLite,
> Angular). As funcionalidades de investimento **não fazem parte do Compendium** e não são
> carregadas pelo backend educacional.

## Funcionalidades

### Acervo e estudo

- **Sem usuário/senha:** o app abre direto no acervo e usa o banco local.
- **Acervo versionado:** `content/**/*.md` — **23 categorias, 54 cursos e 157 aulas**.
- **Catálogo** por categoria → curso → aula, com progresso e “continuar de onde parou”.
- **Busca offline** em título, resumo, objetivos e corpo das aulas.
- **Leitor de aula** em Markdown, com objetivos, seções, exercício corrigido e navegação.
- **Árvore de conteúdos** (`/app/tree`): hierarquia completa com filtro.
- **Progresso e metas:** aulas concluídas, minutos, sequência (streak), percentual por
  curso/categoria, gráficos e objetivos de aulas/minutos/curso/sequência.
- **Backup:** snapshot do SQLite (`VACUUM INTO`) para diretório configurável, com cron e retenção.

### Tutor IA, notas e diagramas

- **Tutor IA** (`/app/tutor`): chat com o conteúdo da aula como contexto, resumos e mapas mentais;
  provedor OpenAI-compatível configurável (OpenCode, OpenAI, OpenRouter etc.).
- **Notas de estudo** (`/app/study-notes`): editor Markdown, vínculo com aula, prévia renderizada,
  ações de IA (resumir/gerar diagrama) e botão “Salvar nota” na própria aula.
- **Diagramas Mermaid** em aulas, notas e respostas do tutor (render lazy, `securityLevel: strict`).
- **Obsidian:** exporta as notas para o vault em Markdown com frontmatter `compendium: true`,
  subpasta configurável e proteção contra sobrescrever notas do usuário.

### Desktop e PWA

- **Desktop Tauri v2** (`desktop-tauri/`): shell Rust + WebView do sistema + sidecar NestJS
  **lite**; dados em `~/.config/Compendium/` (SQLite, backups, log).
- **Atalho KDE:** `scripts/install-kde-shortcut.sh` (menu, área de trabalho e comando
  `compendium`).
- **PWA:** manifest e service worker para o app web; no desktop o service worker é desativado
  para nunca servir uma UI antiga.
- **Tema desk:** azul-preto, verde de ação, números em mono e painéis densos; escuro por padrão,
  com toggle para o claro.

## Prints

| Catálogo e busca | Aula |
|---|---|
| ![Catálogo com busca por Python](docs/prints/01-catalogo.jpeg) | ![Aula de Python com objetivos e exercício](docs/prints/02-aula.jpeg) |

| Objetivos | Notas de estudo |
|---|---|
| ![Objetivos de estudo](docs/prints/03-objetivos.jpeg) | ![Notas com Markdown e diagrama Mermaid](docs/prints/04-notas.jpeg) |

| Tutor IA | Árvore de conteúdos |
|---|---|
| ![Tutor IA com contexto da aula](docs/prints/05-tutor.jpeg) | ![Árvore de conteúdos com navegação lateral e breadcrumb](docs/prints/06-arvore.jpeg) |

## Stack

- **Back:** NestJS 11 · Prisma 6 · SQLite · Swagger.
- **Front:** Angular 20 · PrimeNG 20 (Aura) · ECharts · marked + highlight.js + Mermaid.
- **Desktop:** Tauri v2 (Rust) + WebView do sistema; sidecar NestJS lite.
- **IA:** provedores OpenAI-compatíveis (registry com chave criptografada no SQLite).
- **Infra:** local-first, sem Docker (SQLite em arquivo).

## Acervo offline

O conteúdo é a fonte de verdade e vive no repositório:

```
content/
├── catalog.json            # taxonomia: categorias → cursos
├── index.json              # gerado por scripts/build-content.mjs (não editar)
├── TREE.md                # árvore legível gerada por scripts/build-tree.mjs
├── investimentos/          # 57 aulas de educação financeira (11 trilhas)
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

> A categoria `investimentos/` é **conteúdo educativo** (educação financeira). O produto não tem
> carteira, cotações, corretora, mesa de previsões nem recomendações de investimento.

Cada aula é um Markdown com frontmatter (`id`, `category`, `course`, `title`, `level`, `minutes`,
`objectives`, `takeaways`, `exercise`, `sources`). Os artefatos são gerados por:

```bash
node scripts/build-content.mjs          # valida e gera content/index.json
node scripts/build-content.mjs --check  # só valida (CI)
node scripts/build-content.mjs --stats  # resumo do acervo
node scripts/build-tree.mjs             # gera content/TREE.md (árvore)
```

## Início rápido (web/dev)

```bash
./scripts/install.sh    # dependências, .env, acervo, banco e build do backend lite
./scripts/up.sh         # API lite (3000) + Angular (4200, proxy /api)
```

- App: http://localhost:4200
- API/Swagger: http://localhost:3000/api · http://localhost:3000/api/docs
- O produto abre direto no acervo, sem usuário/senha e sem tela de login (modo local).

Para usar o tutor, configure o provedor em **Tutor IA** (API key, modelo, base URL) ou preencha
`OPENCODE_API_KEY` em `back/.env`.

## Desktop (Tauri)

```bash
./scripts/build-tauri.sh          # acervo + Angular + NestJS lite + template.db + CLI Tauri
cd desktop-tauri && npm run dev
```

- Dados: `~/.config/Compendium/compendium.db`, backups em `~/.config/Compendium/backups`.
- Atalho KDE: `./scripts/install-kde-shortcut.sh` (menu/área de trabalho/comando `compendium`).
- Detalhes e empacotamento: [docs/21-tauri.md](docs/21-tauri.md) e
  [docs/23-migracao-nativa.md](docs/23-migracao-nativa.md).

O primeiro `npm run dev` compila Rust/crates (alguns minutos). O shell usa o Node do sistema (ou
`COMPENDIUM_NODE`) e prefere a UI/backend do repositório em dev.

## Estrutura

```
compendium/
├── content/       # acervo em Markdown (catalog.json + index.json + aulas)
├── back/          # API NestJS + Prisma (SQLite); backend lite (web + desktop)
├── front/         # SPA Angular
├── desktop-tauri/ # shell Tauri (Rust) + sidecar lite
├── docs/          # documentação do produto + docs históricos da base
└── scripts/       # install/up/backup + build-content + atalho KDE
```

## Documentação

| Documento | Conteúdo |
|---|---|
| [Acervo e aprendizado](docs/16-acervo.md) | conteúdo offline, pipeline, catálogo, métricas e objetivos |
| [Taxonomia de grupos](docs/17-taxonomia.md) | grupos de referência, status e fontes legais |
| [Backup do banco](docs/19-backup.md) | snapshot do SQLite, diretório, cron e restauração |
| [Desktop Tauri](docs/21-tauri.md) | shell Rust, WebView do sistema e template reutilizável |
| [Interface: resumo da implementação](docs/22-interface-implementacao.md) | arquitetura, telas, padrões, PWA e desktop |
| [Migração nativa](docs/23-migracao-nativa.md) | fim do shell legado, sidecar lite, comparativos e build |
| [Tutor IA, notas e Obsidian](docs/24-tutor-notas-obsidian.md) | tutor, notas Markdown, Mermaid e sync com vault |

> Os documentos `00`–`13` e `15` descrevem a base `invest-ai` (código legado) e não fazem parte
> do produto educacional.

## Scripts

| Script | O que faz |
|---|---|
| `scripts/install.sh` | instala dependências, cria `.env`, indexa o acervo, banco e build lite |
| `scripts/up.sh` | sobe a API lite (3000) e o frontend (4200) |
| `scripts/build-tauri.sh` | prepara o app Tauri (acervo + UI + backend lite + template) |
| `scripts/compendium-desktop.sh` | launcher do app Tauri (atalho KDE) |
| `scripts/install-kde-shortcut.sh` | instala menu/área de trabalho/comando `compendium` |
| `scripts/desktop-smoke.sh` | smoke headless do sidecar lite + UI + SPA fallback |
| `scripts/backup.sh` / `restore.sh` | backup e restauração manual do SQLite |
| `scripts/self-maintenance.sh` | testes/builds em worktree isolado, sem push automático |

## Testes

```bash
cd back && npm test     # 191 testes (31 suítes), incluindo tutor e Obsidian
cd front && npm run build
```

## Base de código

Este projeto nasceu de um clone do `wsi-invest-ai`. O backend do produto é o **lite**
(`back/src/app-lite.module.ts` + `main-lite.ts`): acervo, notas, backup, tutor, Obsidian e
health. Os módulos de investimento (`market`, `portfolio`, `insights`, `paper`, `scheduler` etc.)
permanecem no repositório apenas como código legado da base: não são carregados pelo app e nem
entram no build lite, que compila só o grafo alcançável a partir de `main-lite.ts`.
