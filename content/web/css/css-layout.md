---
id: "css-layout"
category: "web"
course: "css"
emoji: "🧱"
title: "Layout com Flexbox e Grid"
summary: "Distribuir elementos em uma ou duas dimensões com Flexbox e CSS Grid."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Alinhar itens com Flexbox nos dois eixos"
  - "Montar grades com grid-template-columns e áreas"
  - "Escolher entre Flexbox e Grid conforme o problema"
takeaways:
  - "Flexbox organiza itens em um eixo; Grid organiza em linhas e colunas"
  - "justify-content age no eixo principal e align-items no transversal"
  - "1fr divide o espaço disponível e minmax evita colunas apertadas"
sources:
  - "MDN Web Docs — CC-BY-SA 2.5"
  - "W3C CSS Specifications — W3C Document License"
exercise: {"type":"quiz","question":"No Flexbox, qual propriedade distribui os itens ao longo do eixo principal?","hint":"Ela aceita valores como space-between e center.","choices":["align-items","justify-content","flex-wrap"],"answer":"justify-content","explanation":"justify-content atua no eixo principal; align-items atua no eixo transversal."}
---

## Do fluxo normal ao layout

Sem CSS de layout, elementos de bloco (como `div` e `p`) empilham na vertical e elementos inline (como `span` e `a`) seguem na linha do texto. Esse é o **fluxo normal**, e ele continua sendo a base: uma página não precisa de layout especial para ser legível.

Flexbox e Grid entram quando a posição dos elementos precisa obedecer a uma regra explícita. Eles substituem técnicas antigas como `float` e posicionamento absoluto, que exigiam hacks para tarefas simples. A diferença central: **Flexbox distribui itens em uma dimensão** (linha ou coluna), enquanto **Grid trabalha em duas dimensões ao mesmo tempo** (linhas e colunas).

## Flexbox: uma dimensão

Um container vira flex com `display: flex`. Os filhos passam a ser **itens flex**, organizados ao longo do **eixo principal**, definido por `flex-direction`:

```css
.barra {
  display: flex;
  flex-direction: row;        /* eixo principal: horizontal */
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
```

`justify-content` posiciona no eixo principal (`flex-start`, `center`, `space-between`, `space-around`). `align-items` posiciona no eixo transversal (`stretch` é o padrão, `center`, `flex-start`). Com `flex-direction: column`, os papéis se invertem: o principal passa a ser vertical.

Para controlar o tamanho dos itens, use `flex`. O atalho `flex: 1` significa crescer para ocupar o espaço livre, encolher quando faltar e partir de uma base de 0%. O código abaixo faz o conteúdo central ocupar tudo o que sobra:

```css
.layout { display: flex; gap: 2rem; }
.sidebar { flex: 0 0 240px; }  /* não cresce, base fixa de 240px */
.conteudo { flex: 1; }         /* ocupa o restante */
```

`flex-wrap: wrap` permite quebrar para a próxima linha quando não houver espaço — útil em listas de tags e cards.

## Grid: duas dimensões

Com `display: grid`, o container ganha colunas e linhas explícitas. A unidade `fr` representa uma fração do espaço livre:

```css
.galeria {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}
```

Itens podem ocupar mais de uma célula com `grid-column: span 2` ou com faixas explícitas (`grid-column: 1 / 3`). Para grades responsivas sem media query, `auto-fit` combinado com `minmax` é uma solução elegante:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}
```

O navegador encaixa quantas colunas de no mínimo 240px couberem e distribui o restante com `1fr`. Quando a tela estreita, a grade passa a ter uma coluna naturalmente.

## Quando usar cada um

A escolha começa pela pergunta: o conteúdo precisa se alinhar em **uma direção** ou nas **duas**? Uma barra de navegação, um grupo de botões, um card com ícone e texto ao lado — Flexbox resolve bem. Um dashboard com cabeçalho, menu lateral e área principal, ou uma galeria com linhas e colunas alinhadas — Grid é mais direto.

Na prática os dois se combinam: o Grid posiciona as grandes regiões da página e cada região usa Flexbox para alinhar seu conteúdo interno. Não é preciso escolher um favorito; use a ferramenta que descreve melhor a intenção.

```css
.pagina {
  display: grid;
  grid-template-columns: 240px 1fr;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
}
.cabecalho { display: flex; justify-content: space-between; align-items: center; }
```

## Armadilhas comuns

`justify-content` não centraliza um item no eixo transversal quando `flex-direction: row`; para isso existe `align-items`. Em Grid, `justify-items` e `align-items` alinham o conteúdo dentro de cada célula, enquanto `justify-content` e `align-content` distribuem a grade inteira quando sobra espaço. Confundir esses níveis é a causa mais frequente de "não centraliza".

Outro cuidado é o `min-width` automático dos itens flex: um texto longo pode impedir o encolhimento. `min-width: 0` no item (ou `overflow: hidden`) libera o encolhimento. Por fim, teste com conteúdo real: layouts que funcionam com três palavras costumam quebrar com um parágrafo.
