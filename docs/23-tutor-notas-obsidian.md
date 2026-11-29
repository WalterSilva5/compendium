# 23 — Tutor IA, notas, diagramas e Obsidian

O Compendium é uma ferramenta de **aprendizado auxiliada por IA**: o aluno lê a aula, conversa
com o tutor (com o conteúdo da aula como contexto), cria **notas em Markdown**, gera/renderiza
**diagramas Mermaid** e mantém tudo sincronizado com um **vault do Obsidian**.

## 1. Tutor IA

### Backend

| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/tutor/chat` | Responde uma pergunta com contexto da aula/nota |
| POST | `/api/tutor/diagram` | Gera um diagrama Mermaid sobre um tema |

Payload de `chat`:

```json
{
  "question": "Explique ponteiros com um exemplo",
  "lessonId": "c-ponteiros",
  "context": "texto opcional (ex.: corpo de uma nota)",
  "providerId": "opencode",
  "model": "deepseek-v4-pro",
  "history": [{ "role": "user", "content": "..." }]
}
```

O `TutorService` monta o system prompt com:

- título, resumo, objetivos, takeaways e corpo da aula (`ContentLoader`);
- contexto adicional enviado pelo aluno (limitado a 4.000 caracteres);
- histórico recente (até 8 mensagens).

O provedor é resolvido pelo **`AiProviderRegistry`** (o mesmo do app web): credencial
criptografada no SQLite por tenant ou fallback `OPENCODE_API_KEY` do `.env`. Sem chave, a API
responde 400 com instrução para configurar.

### Frontend

- **`/app/tutor`**: chat, seletor de aula (contexto) e configuração do provedor (API key,
  modelo, base URL, testar conexão).
- **Card "Tutor IA" na aula** (`/app/catalog/:cat/:curso/:aula`): pergunta com a aula como
  contexto, gera diagrama e **salva a resposta como nota**.
- Respostas renderizam Markdown e Mermaid.

## 2. Notas de estudo

- Modelo `Document` (título, corpo Markdown, tags, anexos) com CRUD em `/api/documents`.
- **Vínculo com aula** via tag `aula:<lessonId>` (sem migração de schema; o Obsidian leva a tag
  no frontmatter).
- Editor em **`/app/study-notes`**:
  - título, aula vinculada (select da árvore), tags e corpo Markdown;
  - prévia renderizada com Mermaid;
  - inserir diagrama, **resumir com IA**, **gerar diagrama com IA**;
  - botão **Salvar nota** também na aula (cria a nota com o conteúdo da aula).
- A página usa `MarkdownPipe` + `MermaidDirective`; o HTML é sanitizado com DOMPurify.

## 3. Diagramas (Mermaid)

- Blocos ` ```mermaid ` em notas, aulas e respostas do tutor são renderizados no cliente.
- `MermaidDirective` importa o Mermaid **sob demanda** (chunk lazy), usa
  `securityLevel: 'strict'` e re-renderiza quando o conteúdo muda.
- O tutor pode gerar diagramas (`flowchart TD`, `graph LR`, `mindmap`) via
  `POST /api/tutor/diagram`; o backend extrai apenas o bloco Mermaid.
- Diagramas inválidos permanecem como bloco de código (sem quebrar a página).

## 4. Vínculo com o Obsidian

### Configuração

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/obsidian/settings` | Status + configuração |
| PUT | `/api/obsidian/settings` | Salva `vault` e `subdir` |
| GET | `/api/obsidian/status` | Status (notas, último sync, diretório) |
| POST | `/api/obsidian/sync` | Exporta todas as notas |

- **Vault**: caminho absoluto, relativo ao processo ou `~/...`; precisa existir e ser gravável.
- **Subpasta**: padrão `Compendium`; `..` e barras normalizadas.
- **Sync**: grava um `.md` por nota em `<vault>/<subdir>/` com frontmatter:

```markdown
---
title: "Mapa mental de Python"
compendium: true
id: "cmx..."
tags: "revisão, aula:py-intro"
updatedAt: "2026-..."
---

# conteúdo da nota
```

- **Proteção**: se o arquivo já existir **sem** `compendium: true`, ele é **preservado**
  (`skipped`), para nunca sobrescrever notas do usuário.
- As configurações ficam em `AppSetting`, no mesmo SQLite do tracking.

## 5. Onde fica cada coisa

| Item | Caminho |
|---|---|
| Tutor (backend) | `back/src/modules/tutor/` |
| Notas (backend) | `back/src/modules/documents/` (CRUD + PATCH) |
| Obsidian (backend) | `back/src/modules/obsidian/` |
| Render Mermaid | `front/src/app/shared/mermaid.directive.ts` |
| Chat do tutor | `front/src/app/shared/tutor-chat.component.ts` |
| Página de notas | `front/src/app/pages/study-notes/` |
| Página do tutor | `front/src/app/pages/tutor/` |
| Card na aula | `front/src/app/pages/catalog/lesson.component.ts` |

## 6. Como usar

1. Abra **Tutor IA** e escolha um provedor (ex.: OpenCode), informe a API key e o modelo;
   clique em **Testar conexão**.
2. Em **Aprender**, abra uma aula e use o card **Tutor IA** para perguntar/gerar diagrama.
3. Em **Notas de estudo**, escreva/edite em Markdown, vincule a uma aula e use as ações de IA.
4. Em **Notas → Obsidian**, informe o vault (ex.: `~/Obsidian/MeuVault`) e a subpasta;
   salve e clique em **Sincronizar agora**.

## 7. Segurança e limites

- Chave do provedor criptografada no SQLite; nunca é devolvida pela API.
- Markdown sanitizado (DOMPurify) e Mermaid em modo `strict`.
- O sync **exporta**; importar notas do vault ainda não está implementado.
- Sem streaming no tutor (resposta completa); o chat do app de investimentos continua separado.
- Sem embeddings: o tutor usa o conteúdo da aula/nota como contexto direto.
- Testes: `tutor.service.spec.ts` e `obsidian.service.spec.ts` cobrem contexto, extração de
  Mermaid e exportação com proteção de arquivos.
