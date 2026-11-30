# 16 — Acervo e aprendizado (Compendium)

Plataforma de aprendizado offline: o acervo é versionado em Markdown no repositório, indexado
em `content/index.json` e carregado em memória pela API. Clonar o projeto entrega o conteúdo
inteiro — sem internet, sem banco de conteúdo e sem serviço externo.

## Estrutura do acervo

```
content/
├── catalog.json      # taxonomia (categorias → cursos)
├── index.json        # gerado por scripts/build-content.mjs (nunca editar à mão)
├── investimentos/    # 57 aulas autorais (11 trilhas, migradas do módulo teach)
├── programacao/      # Python, C, Go, Rust
├── web/              # HTML, CSS, JavaScript, TypeScript
├── banco-de-dados/   # SQL, PostgreSQL, modelagem
├── ciencia-da-computacao/  # algoritmos e estruturas de dados
├── java-e-jvm/       # Java e Spring Boot
├── devops/           # Git e Docker
├── qualidade/        # testes e TDD
├── mobile/           # Flutter
└── machine-learning/ # fundamentos e Python para dados
```

Cada aula é **um arquivo Markdown** com frontmatter. O nome do arquivo não importa; o `id` é a
chave única global.

```markdown
---
id: "py-intro"
category: "programacao"
course: "python"
emoji: "🐍"
title: "Seu primeiro programa em Python"
summary: "Como executar código e o primeiro print."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Executar um arquivo Python pela linha de comando"
takeaways:
  - "print() mostra valores na saída padrão"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual comando executa ola.py?","hint":"O interpretador é python3.","choices":["python3 ola.py","run ola.py"],"answer":"python3 ola.py","explanation":"Chamamos o interpretador com o arquivo."}
---

## O que é Python

Python é uma linguagem interpretada...
```

### Campos do frontmatter

| Campo | Obrigatório | Uso |
|---|---|---|
| `id` | sim | Chave única da aula (também usada no progresso) |
| `category` | sim | Id da categoria em `catalog.json` |
| `course` | sim | Id do curso em `catalog.json` |
| `title` | sim | Título exibido |
| `emoji` | não | Ícone da aula (padrão 📘) |
| `summary` | não | Resumo curto |
| `level` | não | `iniciante`, `intermediário` ou `avançado` |
| `minutes` | não | Tempo estimado (padrão 10) |
| `order` | não | Ordem dentro do curso |
| `objectives` | não | Lista "ao terminar, você consegue" |
| `takeaways` | não | Lista "leve daqui" |
| `sources` | não | Fontes/licença do conteúdo |
| `exercise` | não | Objeto JSON: `type`, `question`, `hint`, `choices`, `answer`, `explanation` |

### Taxonomia (`catalog.json`)

Categorias têm `id`, `label`, `emoji`, `description`, `order` e `courses`. Cada curso tem `id`,
`label`, `emoji`, `tagline`, `description`, `goals` e `order`. O build falha se um curso não
tiver aulas ou se uma aula não pertencer a um curso do catálogo — isso evita conteúdo órfão.

## Pipeline

```bash
node scripts/build-content.mjs          # valida e grava content/index.json
node scripts/build-content.mjs --check  # só valida (CI)
node scripts/build-content.mjs --stats  # imprime o resumo do acervo
```

O `install.sh` e o `up.sh` rodam o build automaticamente. O índice contém a taxonomia resolvida,
os ids das aulas por curso e o conteúdo completo de cada aula (incluindo o corpo Markdown), para a
API não depender de leitura de disco a cada requisição.

## Backend (`CatalogModule`)

- `ContentLoader` lê `content/index.json` no boot e monta categorias, cursos e aulas em memória.
  Resolve o caminho por `CONTENT_DIR`, `../content`, `./content` ou pela pasta do módulo.
- `CatalogService` combina o acervo com `LessonProgress`/`LearningGoal` (SQLite, escopado por tenant).

### Endpoints (`/api/catalog`)

| Método | Rota | O que faz |
|---|---|---|
| GET | `/home` | Totais, sequência, "continuar" e categorias com progresso |
| GET | `/categories` | Taxonomia com progresso |
| GET | `/search?q=` | Busca offline (título, resumo, objetivos, corpo) |
| GET | `/tree` | Árvore completa categoria → curso → aula com progresso |
| GET | `/courses/:category/:course` | Curso + aulas + progresso |
| GET | `/lessons/:id` | Aula completa + navegação + progresso |
| POST | `/lessons/:id/complete` | Marca a aula como concluída |
| POST | `/lessons/:id/answer` | Corrige exercício (quiz com gabarito; análise sem nota) |
| GET | `/metrics` | Métricas do aluno (totais, streak, 30 dias, por categoria/curso, objetivos) |
| GET/POST | `/goals` | Lista/cria objetivos |
| PATCH/DELETE | `/goals/:id` | Edita/exclui objetivo |

## Progresso, métricas e objetivos

- **Progresso** fica em `LessonProgress` (`tenantId + lessonId`, tentativas, acerto, `completedAt`).
- **Métricas** (`/metrics`) calculam:
  - aulas concluídas / total e percentual;
  - minutos estudados / total;
  - sequência (streak) de dias com conclusão;
  - conclusões nos últimos 30 dias (série para o gráfico);
  - progresso por categoria e por curso.
- **Objetivos** (`LearningGoal`) têm `kind`:
  - `lessons` — aulas concluídas (globais ou de um curso);
  - `minutes` — minutos estudados;
  - `course` — percentual de conclusão de um curso (meta padrão 100%);
  - `streak` — sequência de dias.
  O progresso (`current`, `percent`, `done`, `overdue`, `daysLeft`) é calculado na leitura, então
  nunca fica dessincronizado do progresso real.

## Como adicionar conteúdo

1. Crie a categoria/curso em `content/catalog.json` (se ainda não existir).
2. Crie `content/<categoria>/<curso>/<aula>.md` com o frontmatter.
3. Rode `node scripts/build-content.mjs`.
4. Suba de novo (`./scripts/up.sh`) — a API recarrega o índice no boot.

> Conteúdo de terceiros só entra com licença compatível e atribuição no campo `sources`
> (ex.: CC-BY-SA). Textos de sites de tutoriais de terceiros são protegidos por direitos
> autorais e **não** devem ser copiados — o acervo do Compendium é redigido do zero.

## Limitações conhecidas

- Busca é textual (sem embeddings); suficiente para o acervo atual e 100% offline.
- Exercícios de análise (sem gabarito fixo) não têm nota automática — o aluno conclui a aula.
- O índice é recarregado no boot; para conteúdo novo em runtime, reinicie a API.
