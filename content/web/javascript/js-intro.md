---
id: "js-intro"
category: "web"
course: "javascript"
emoji: "⚡"
title: "Introdução ao JavaScript"
summary: "Variáveis, tipos e funções — o comportamento que roda no navegador."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Declarar variáveis com let e const"
  - "Reconhecer tipos primitivos"
  - "Escrever e chamar funções"
takeaways:
  - "const para o que não muda; let para o que muda"
  - "Tipos primitivos: string, number, boolean, null e undefined"
  - "Função recebe parâmetros e devolve um valor"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual palavra declara uma constante que não será reatribuída?","hint":"Não é let.","choices":["var","const","fixed"],"answer":"const","explanation":"const impede reatribuição; let permite; var é o legado com escopo de função."}
---

## Onde o JavaScript roda

No navegador, o JavaScript roda ao lado do HTML e do CSS. Você pode incluí-lo numa tag `<script>` ou num arquivo `.js` referenciado com `<script src="app.js" defer></script>`. O atributo `defer` espera o HTML ser lido antes de executar.

## Variáveis

```js
const nome = "Ana";
let idade = 28;
idade = 29; // ok: let permite reatribuir
// nome = "Bia"; // erro: const não permite
```

Use `const` por padrão e `let` só quando o valor precisar mudar. Evite `var`: ele tem regras de escopo mais confusas.

## Tipos

```js
const texto = "olá";      // string
const numero = 42;        // number
const decimal = 1.5;      // number (não há int separado)
const ativo = true;       // boolean
const vazio = null;       // ausência intencional
let indefinido;           // undefined
const lista = [1, 2, 3];  // array (objeto)
const pessoa = { nome: "Ana", idade: 28 }; // objeto
```

O operador `typeof` revela o tipo: `typeof "olá"` devolve `"string"`.

## Funções

```js
function somar(a, b) {
  return a + b;
}

const subtrair = (a, b) => a - b;

console.log(somar(2, 3));      // 5
console.log(subtrair(5, 2));   // 3
```

A função recebe **parâmetros**, executa um bloco e devolve um valor com `return`. Sem `return`, o resultado é `undefined`. A forma `(a, b) => ...` é a **arrow function**, comum em callbacks.

## Console

`console.log(valor)` imprime no console do navegador (F12 → Console). É a ferramenta de depuração mais direta para começar.
