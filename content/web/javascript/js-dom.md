---
id: "js-dom"
category: "web"
course: "javascript"
emoji: "🧩"
title: "DOM e eventos"
summary: "Selecionar elementos da página e reagir a cliques e digitação."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Selecionar elementos com querySelector"
  - "Alterar texto e classes"
  - "Escutar eventos com addEventListener"
takeaways:
  - "O DOM é a árvore de elementos que o JavaScript manipula"
  - "querySelector aceita seletor CSS"
  - "addEventListener liga um evento a uma função"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual método seleciona o primeiro elemento que casa com um seletor CSS?","hint":"Aceita seletores como #id e .classe.","choices":["getElement","querySelector","findNode"],"answer":"querySelector","explanation":"querySelector devolve o primeiro elemento que casa com o seletor CSS informado."}
---

## O que é o DOM

Quando o navegador lê o HTML, ele monta uma **árvore de objetos** chamada DOM (Document Object Model). Cada tag vira um nó que o JavaScript pode ler e alterar. Mudar o DOM muda a página na hora, sem recarregar.

## Selecionar elementos

```html
<h1 id="titulo">Olá</h1>
<p class="destaque">Texto</p>
<button id="botao">Clique</button>
```

```js
const titulo = document.querySelector("#titulo");
const destaque = document.querySelector(".destaque");
const botao = document.querySelector("#botao");
```

`querySelector` aceita qualquer seletor CSS e devolve o **primeiro** que casar. `querySelectorAll` devolve todos.

## Alterar conteúdo e estilo

```js
titulo.textContent = "Novo título";
destaque.classList.add("ativo");
destaque.style.color = "tomato";
```

Prefira `textContent` para texto (seguro) e `classList` para estilo (o CSS continua mandando). Evite montar HTML com dados do usuário — isso abre espaço para XSS.

## Eventos

```js
botao.addEventListener("click", () => {
  titulo.textContent = "Você clicou!";
});
```

O primeiro argumento é o nome do evento (`click`, `input`, `submit`, `keydown`…); o segundo é a função que roda quando ele acontece. Para formulários, use `event.preventDefault()` para impedir o recarregamento da página.

## Um contador completo

```html
<p>Cliques: <span id="contador">0</span></p>
<button id="somar">+1</button>
```

```js
let total = 0;
const saida = document.querySelector("#contador");
document.querySelector("#somar").addEventListener("click", () => {
  total += 1;
  saida.textContent = String(total);
});
```

Esse é o ciclo fundamental: **selecionar → escutar → atualizar**.
