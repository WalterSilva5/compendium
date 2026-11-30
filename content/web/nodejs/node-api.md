---
id: "node-api"
category: "web"
course: "nodejs"
emoji: "🌐"
title: "A primeira API HTTP"
summary: "Subir um servidor, responder rotas e ler JSON do corpo da requisição."
level: "iniciante"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Criar um servidor HTTP com o módulo nativo"
  - "Separar rotas por método e caminho"
  - "Ler corpo JSON em requisições POST"
takeaways:
  - "http.createServer recebe (req, res) por requisição"
  - "req.method + req.url definem a rota"
  - "POST com JSON exige acumular chunks e fazer parse"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Como o handler sabe que a requisição é um POST para /itens?","hint":"Dois campos do req decidem.","choices":["req.body e req.query","req.method e req.url","req.status e req.headers"],"answer":"req.method e req.url","explanation":"O método (GET, POST…) e a URL definem a rota; o servidor ramifica a resposta a partir desses dois campos."}
---

## Servidor em dez linhas

O Node inclui o módulo `http` — sem dependência externa dá para subir um servidor real:

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true }));
});

server.listen(3000, () => console.log("ouvindo em 3000"));
```

Cada requisição chama a função com `req` (o que chegou) e `res` (o que vai voltar). Teste com `curl http://localhost:3000`.

## Ramificando rotas

```js
const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/itens") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(itens));
  } else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ erro: "não encontrado" }));
  }
});
```

Rota desconhecida devolve **404 com corpo JSON** — APIs bem-comportadas nunca respondem erro em HTML para cliente JSON.

## Recebendo JSON no POST

O corpo chega em pedaços (chunks) que precisam ser acumulados:

```js
if (req.method === "POST" && req.url === "/itens") {
  let corpo = "";
  req.on("data", (parte) => (corpo += parte));
  req.on("end", () => {
    const item = JSON.parse(corpo);
    itens.push(item);
    res.writeHead(201, { "Content-Type": "application/json" });
    res.end(JSON.stringify(item));
  });
}
```

`201` sinaliza "criado". Quando as ramificações `if/else` começarem a incomodar, é o sinal de que um framework de roteamento (como Express) passou a valer a pena.

> Próximo passo: async/await — escrever assincronia como código sequencial.
