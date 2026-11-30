---
id: "mongo-agregacao"
category: "banco-de-dados"
course: "mongodb"
emoji: "📊"
title: "Agregação: totais sem sair do banco"
summary: "Pipeline com $match, $group e $sort para responder perguntas de negócio direto no servidor."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Montar um pipeline de agregação em estágios"
  - "Agrupar com $group e acumuladores como $sum"
  - "Filtrar e ordenar o resultado no próprio banco"
takeaways:
  - "Pipeline é uma esteira: cada estágio transforma e passa adiante"
  - "$group agrupa por _id e calcula com acumuladores"
  - "Filtrar cedo com $match deixa o pipeline mais rápido"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"No pipeline, por que colocar $match antes de $group?","hint":"Pense na quantidade de documentos que cada estágio processa.","choices":["Porque a sintaxe exige","Para reduzir os documentos antes de agrupar","Para ordenar o resultado"],"answer":"Para reduzir os documentos antes de agrupar","explanation":"$match filtra primeiro, então o $group processa menos documentos — menos trabalho, resposta mais rápida. Filtrar cedo é a otimização mais simples do pipeline."}
---

## Perguntas que o find não responde

"Qual o faturamento por categoria?" exige agrupar, somar e ordenar — o `find` só filtra e devolve. O **pipeline de agregação** resolve isso em estágios encadeados, cada um transformando a saída do anterior:

```js
db.vendas.aggregate([
  { $match: { ano: 2026 } },
  { $group: { _id: "$categoria", total: { $sum: "$valor" } } },
  { $sort: { total: -1 } }
])
```

## Lendo estágio por estágio

1. **`$match`** — filtra, como o `find`. Aqui, só vendas de 2026 seguem adiante.
2. **`$group`** — agrupa pelo campo `_id` (aqui, a categoria) e calcula acumuladores: `$sum` soma, `$avg` tira média, `$count` conta. O `$` antes do nome indica "valor do campo".
3. **`$sort`** — ordena: `-1` decrescente, `1` crescente. Aqui, maior faturamento primeiro.

O resultado sai pronto para o relatório, sem trazer milhares de documentos para a aplicação somar em memória.

## Quando usar

Sempre que a pergunta envolver **resumo**: totais por período, médias por grupo, top-N rankings. É o equivalente do `GROUP BY` do SQL, com a vantagem de encadear transformações — dá para filtrar, agrupar, reagrupar e formatar numa tacada só.

> Fim do curso. Para modelagem relacional clássica, veja `modelagem de dados`; para consultas SQL, o curso de SQL.
