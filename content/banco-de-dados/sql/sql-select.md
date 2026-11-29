---
id: "sql-select"
category: "banco-de-dados"
course: "sql"
emoji: "🔎"
title: "SELECT: perguntando ao banco"
summary: "Escolher colunas, filtrar linhas, ordenar e limitar resultados."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Escrever um SELECT com colunas específicas"
  - "Filtrar com WHERE e combinar condições"
  - "Ordenar com ORDER BY e limitar com LIMIT"
takeaways:
  - "SELECT colunas FROM tabela é o esqueleto da consulta"
  - "WHERE filtra antes de agrupar; ORDER BY só ordena a saída"
  - "LIMIT corta o resultado, útil em exploração"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual cláusula filtra as linhas de uma consulta?","hint":"Ela vem antes do ORDER BY.","choices":["WHERE","GROUP","FILTER"],"answer":"WHERE","explanation":"WHERE aplica a condição linha a linha; GROUP BY agrupa e HAVING filtra grupos."}
---

## O esqueleto

```sql
SELECT nome, email
FROM clientes;
```

`SELECT` escolhe as **colunas**; `FROM` diz de qual **tabela**. `SELECT *` traz todas as colunas — útil para explorar, ruim para produção (traz o que você não precisa).

## Filtrar com WHERE

```sql
SELECT nome, cidade
FROM clientes
WHERE cidade = 'São Paulo';
```

Comparadores: `=`, `<>` (ou `!=`), `>`, `>=`, `<`, `<=`. Combine condições com `AND` e `OR`; use parênteses para deixar a precedência explícita.

```sql
SELECT nome
FROM clientes
WHERE cidade = 'São Paulo'
  AND idade >= 18;
```

Para listas de valores, use `IN`; para padrões de texto, `LIKE`:

```sql
SELECT nome FROM clientes WHERE cidade IN ('São Paulo', 'Campinas');
SELECT nome FROM clientes WHERE nome LIKE 'Ana%'; -- começa com Ana
```

## Ordenar e limitar

```sql
SELECT nome, idade
FROM clientes
ORDER BY idade DESC, nome ASC
LIMIT 10;
```

`ASC` é o padrão (crescente); `DESC` inverte. `LIMIT` corta a quantidade de linhas devolvidas — essencial para ver uma amostra antes de rodar a consulta inteira.

## NULL não é igual a nada

`NULL` representa ausência de valor. `idade = NULL` nunca é verdadeiro; use `IS NULL` / `IS NOT NULL`:

```sql
SELECT nome FROM clientes WHERE email IS NULL;
```
