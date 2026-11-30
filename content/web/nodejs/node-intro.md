---
id: "node-intro"
category: "web"
course: "nodejs"
emoji: "🟢"
title: "Node.js: JavaScript fora do navegador"
summary: "O runtime V8 no servidor, o event loop não-bloqueante e o primeiro script executado."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o que o Node.js executa"
  - "Rodar scripts e ler argumentos de linha de comando"
  - "Entender o event loop não-bloqueante"
takeaways:
  - "Node executa JS no servidor sobre o motor V8"
  - "I/O é assíncrono: o programa não trava esperando"
  - "process.argv entrega os argumentos do comando"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que o Node.js lida bem com muitas conexões simultâneas?","hint":"Pense em esperar sem travar.","choices":["Porque usa threads para tudo","Porque I/O é assíncrono: espera sem bloquear o loop","Porque compila para binário nativo"],"answer":"Porque I/O é assíncrono: espera sem bloquear o loop","explanation":"Operações de rede/disco registram um callback e liberam o loop; quando terminam, o callback entra na fila. Um thread dá conta de milhares de conexões ociosas."}
---

## O JavaScript saiu do navegador

Todo navegador embute um motor JavaScript (o Chrome usa o V8). O Node.js pega esse motor, soma APIs de sistema — arquivos, rede, processos — e entrega um **runtime**: um programa que executa JavaScript fora de qualquer página.

```bash
node -v
node ola.js
```

O arquivo é JavaScript comum; o que muda é o ambiente: em vez de `document` e `window`, você tem `process`, `fs` e `console`.

## Lendo argumentos

```js
// soma.js
const [a, b] = process.argv.slice(2).map(Number);
console.log(a + b);
```

```bash
node soma.js 40 2  # 42
```

`process.argv` traz o comando inteiro; as duas primeiras posições são o próprio `node` e o arquivo — por isso o `slice(2)`.

## O event loop em uma ideia

Imagine um balcão com um atendente só. Pedidos que exigem espera (buscar no banco, ler arquivo) recebem uma senha: o atendente anota "me avise quando pronto" e atende o próximo. Quando a resposta chega, o aviso entra na fila e é processado na vez.

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
// A, C, B — o timer espera a vez, mesmo com 0ms
```

Esse modelo **single-thread com I/O assíncrono** é ótimo para APIs e tempo real, e ruim para cálculo pesado puro (que prende o atendente). Saber essa fronteira evita arquiteturas erradas.

> Próximo passo: organizar código em módulos.
