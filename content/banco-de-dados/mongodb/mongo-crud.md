---
id: "mongo-crud"
category: "banco-de-dados"
course: "mongodb"
emoji: "🔄"
title: "CRUD: criar, ler, atualizar e apagar"
summary: "Operações de escrita e leitura com filtros, múltiplos documentos e o cuidado com updates."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Inserir um ou vários documentos"
  - "Filtrar leituras com operadores de comparação"
  - "Atualizar e apagar com filtro preciso"
takeaways:
  - "insertMany grava vários documentos de uma vez"
  - "Filtros usam operadores como $gt; update exige $set"
  - "Sem filtro, update e delete atingem a coleção inteira"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `db.produtos.updateMany({}, { $set: { ativo: true } })` faz?","hint":"O filtro vazio casa com tudo.","choices":["Atualiza só o primeiro produto","Ativa todos os produtos da coleção","Gera erro por filtro ausente"],"answer":"Ativa todos os produtos da coleção","explanation":"Filtro vazio seleciona todos os documentos; sem um critério restritivo, o update atinge a coleção inteira — o equivalente ao UPDATE sem WHERE."}
---

## Inserindo

```js
db.produtos.insertOne({ nome: "Caderno", preco: 18.5, estoque: 40 })
db.produtos.insertMany([
  { nome: "Caneta", preco: 3.2, estoque: 200 },
  { nome: "Lápis", preco: 1.8, estoque: 350 }
])
```

Cada documento ganha automaticamente um campo `_id` único, que funciona como chave primária. Você pode definir o seu próprio `_id`, mas o gerado pelo servidor já resolve quase todos os casos.

## Lendo com filtros

O segundo argumento do `find` é o filtro — um documento que descreve as condições:

```js
db.produtos.find({ preco: { $gt: 5 } })
db.produtos.find({ estoque: { $gte: 100 }, preco: { $lt: 10 } })
```

Os operadores começam com `$`: `$gt` (maior), `$gte` (maior ou igual), `$lt`, `$lte`, `$ne` (diferente). Condições no mesmo objeto se somam como E lógico.

## Atualizando

Atualizar exige o operador `$set` — sem ele, o documento seria **substituído** pelo novo conteúdo:

```js
db.produtos.updateOne(
  { nome: "Caderno" },
  { $set: { preco: 19.9 } }
)
```

`updateOne` mexe no primeiro que casar; `updateMany` mexe em todos os que casarem. E vale o mesmo alerta do SQL: filtro vazio ou ausente de critério atinge a coleção inteira. O hábito SELECT-antes-de-escrever continua valendo — confira com `find` antes de atualizar.

## Apagando

```js
db.produtos.deleteOne({ nome: "Lápis" })
db.produtos.deleteMany({ estoque: 0 })
```

Sem arrependimento possível sem backup: apagou, sumiu. Em produção, prefira marcar como inativo (`$set: { ativo: false }`) a apagar de verdade, a menos que a remoção seja a intenção.

> Próximo passo: modelar documentos — embutir ou referenciar?
