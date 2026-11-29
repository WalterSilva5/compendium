---
id: "sql-agregacoes"
category: "banco-de-dados"
course: "sql"
emoji: "📊"
title: "Agregações: GROUP BY"
summary: "Resumir linhas com COUNT, SUM, AVG e filtrar grupos com HAVING."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Usar COUNT, SUM, AVG, MIN e MAX"
  - "Agrupar com GROUP BY"
  - "Filtrar grupos com HAVING"
takeaways:
  - "Agregações transformam muitas linhas em um resumo"
  - "GROUP BY define o grão do resumo"
  - "WHERE filtra linhas; HAVING filtra grupos"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual cláusula filtra grupos depois do GROUP BY?","hint":"Não é WHERE.","choices":["HAVING","WHERE","FILTER"],"answer":"HAVING","explanation":"HAVING aplica condições aos grupos já agregados; WHERE filtra linhas antes da agregação."}
---

## As funções de resumo

```sql
SELECT COUNT(*) AS total,
       SUM(total) AS faturamento,
       AVG(total) AS ticket_medio
FROM pedidos;
```

- `COUNT(*)` conta linhas; `COUNT(coluna)` ignora `NULL`.
- `SUM` soma; `AVG` calcula a média; `MIN`/`MAX` pegam extremos.

O resultado é **uma linha** com o resumo de todas as linhas de entrada.

## GROUP BY

Para resumir por categoria, agrupe:

```sql
SELECT cliente_id,
       COUNT(*) AS pedidos,
       SUM(total) AS total_gasto
FROM pedidos
GROUP BY cliente_id
ORDER BY total_gasto DESC;
```

Cada grupo vira uma linha. Regra prática: toda coluna do `SELECT` que não está dentro de uma agregação precisa estar no `GROUP BY`.

## HAVING

`WHERE` filtra **linhas antes** de agrupar; `HAVING` filtra **grupos depois**:

```sql
SELECT cliente_id, SUM(total) AS total_gasto
FROM pedidos
WHERE data >= '2025-01-01'
GROUP BY cliente_id
HAVING SUM(total) > 1000
ORDER BY total_gasto DESC;
```

## Ordem lógica da consulta

Embora você escreva `SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... ORDER BY`, o banco avalia mais ou menos assim:

1. `FROM` (origem)
2. `WHERE` (filtra linhas)
3. `GROUP BY` (agrupa)
4. `HAVING` (filtra grupos)
5. `SELECT` (calcula colunas)
6. `ORDER BY` (ordena a saída)
7. `LIMIT` (corta)

Entender essa ordem explica por que um apelido criado no `SELECT` às vezes não funciona no `WHERE` — ele ainda não existia nessa etapa.
