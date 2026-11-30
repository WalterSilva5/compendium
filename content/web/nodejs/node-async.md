---
id: "node-async"
category: "web"
course: "nodejs"
emoji: "⏳"
title: "Async/await sem callback hell"
summary: "Promises encadeadas com then, o par try/catch com await e paralelismo com Promise.all."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Encadear Promises sem aninhar callbacks"
  - "Tratar erros assíncronos com try/catch"
  - "Paralelizar independentes com Promise.all"
takeaways:
  - "Promise representa valor futuro; await pausa sem travar"
  - "await só existe dentro de função async (ou módulo ESM)"
  - "Independentes rodam juntos com Promise.all; dependentes, em sequência"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Duas buscas independentes ao banco: qual forma é mais rápida?","hint":"Independentes não precisam esperar uma à outra.","choices":["await uma, depois await outra","Promise.all([buscaA(), buscaB()])","Executar dentro de for"],"answer":"Promise.all([buscaA(), buscaB()])","explanation":"Awaits sequenciais somam os tempos; Promise.all dispara as duas juntas e espera ambas — o total é o da mais lenta, não a soma."}
---

## Do callback à Promise

Código assíncrono antigo aninhava callbacks — a "pirâmide da desgraça". A **Promise** embrulha o futuro num objeto com três estados: pendente, cumprida ou rejeitada:

```js
import { readFile } from "node:fs/promises";

readFile("nota.txt", "utf-8")
  .then((texto) => console.log(texto))
  .catch((erro) => console.error("falhou:", erro.message));
```

## async/await: sequencial por fora, assíncrono por dentro

```js
async function mostrarNota() {
  try {
    const texto = await readFile("nota.txt", "utf-8");
    console.log(texto);
  } catch (erro) {
    console.error("falhou:", erro.message);
  }
}
```

O `await` pausa **aquela função** até a Promise cumprir — o event loop segue livre. Erros viram exceção normal, tratada com `try/catch`. Regra de bolso: função que usa `await` precisa de `async` (em módulos ESM, o topo do arquivo também aceita `await` direto).

## Paralelismo real com Promise.all

```js
// lento: soma os tempos
const a = await buscaA();
const b = await buscaB();

// rápido: roda junto
const [a, b] = await Promise.all([buscaA(), buscaB()]);
```

Se uma rejeitar, o `all` rejeita inteiro — para tolerar falhas individuais, use `Promise.allSettled` e inspecione cada resultado.

> Fim do curso. Para servir essa API em produção, veja Docker e Kubernetes.
