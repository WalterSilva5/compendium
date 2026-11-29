---
id: "sql-joins"
category: "banco-de-dados"
course: "sql"
emoji: "🔗"
title: "JOINs: combinando tabelas"
summary: "Cruzar dados de tabelas relacionadas com INNER e LEFT JOIN."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Entender chave primária e estrangeira"
  - "Combinar tabelas com INNER JOIN"
  - "Preservar linhas sem correspondência com LEFT JOIN"
takeaways:
  - "JOIN combina linhas por uma condição de igualdade"
  - "INNER só traz quem casa dos dois lados"
  - "LEFT mantém todas as linhas da tabela da esquerda"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual JOIN mantém todas as linhas da tabela da esquerda, mesmo sem par?","hint":"O nome vem do lado preservado.","choices":["INNER JOIN","LEFT JOIN","CROSS JOIN"],"answer":"LEFT JOIN","explanation":"LEFT JOIN preserva a tabela da esquerda e preenche com NULL quando não há correspondência."}
---

## Por que separar tabelas

Um pedido tem cliente, itens e endereço. Guardar tudo numa tabela só duplicaria dados e criaria inconsistência. O modelo relacional separa em tabelas ligadas por **chaves**: a `clientes.id` (primária) aparece como `pedidos.cliente_id` (estrangeira).

## INNER JOIN

```sql
SELECT p.id, c.nome, p.total
FROM pedidos p
INNER JOIN clientes c ON c.id = p.cliente_id;
```

O `ON` define como as linhas se conectam. `INNER JOIN` devolve **apenas** pedidos que têm cliente correspondente (e clientes que têm pedido). Os apelidos `p` e `c` evitam repetir o nome da tabela.

## LEFT JOIN

```sql
SELECT c.nome, p.id AS pedido
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id;
```

`LEFT JOIN` mantém **todos os clientes**, mesmo os que nunca compraram; nesses casos as colunas de `pedidos` vêm `NULL`. É a consulta clássica de "quem não comprou".

## Cuidado com duplicação

Se um cliente tem três pedidos, o `JOIN` devolve o cliente três vezes — uma por pedido. Isso é esperado: a granularidade do resultado passa a ser a do pedido. Para contar clientes distintos, use `COUNT(DISTINCT c.id)`.

## Múltiplos joins

```sql
SELECT p.id, c.nome, i.produto, i.quantidade
FROM pedidos p
INNER JOIN clientes c ON c.id = p.cliente_id
INNER JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.data >= '2025-01-01';
```

Cada `JOIN` adiciona uma tabela e sua condição. Leia a consulta como uma cadeia: pedidos → clientes → itens.
