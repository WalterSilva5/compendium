---
id: "spark-dataframes"
category: "big-data"
course: "spark"
emoji: "⚡"
title: "DataFrames e Spark SQL"
summary: "Transformações colunares, consultas SQL, controle de partições e quando o cache realmente ajuda."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Combinar select, filter, withColumn e groupBy em um pipeline"
  - "Consultar DataFrames com SQL por meio de views temporárias"
  - "Decidir entre repartition, coalesce e partitionBy na escrita"
takeaways:
  - "Cada transformação devolve um novo DataFrame imutável"
  - "repartition faz shuffle; coalesce apenas junta partições existentes"
  - "Cache só compensa quando o mesmo resultado é reutilizado"
sources:
  - "spark.apache.org/docs/latest/sql-programming-guide.html — Apache-2.0 (referência; texto autoral)"
  - "spark.apache.org/docs/latest/api/python/reference/pyspark.sql.html — Apache-2.0"
exercise: {"type":"quiz","question":"Qual operação reduz o número de partições sem provocar um shuffle completo dos dados?","hint":"Ela junta partições vizinhas, mas não redistribui linhas entre todas.","choices":["coalesce","repartition","groupBy"],"answer":"coalesce","explanation":"coalesce combina partições existentes em menos partições, movendo o mínimo de dados. repartition redistribui tudo por hash ou round-robin e paga o custo do shuffle."}
---

## A tabela que atravessa máquinas

Um DataFrame é uma tabela distribuída e imutável, com colunas nomeadas e tipos definidos. Cada transformação devolve um **novo** DataFrame: nada é alterado no original. Isso permite que o Spark guarde a linhagem das operações e reconstrua partes perdidas se um executor cair.

A grande vantagem sobre o RDD é que o Catalyst enxerga a estrutura. Ele sabe quais colunas são usadas, empurra filtros para a leitura e escolhe como juntar tabelas. Você escreve a intenção; o motor decide o caminho.

```python
from pyspark.sql import functions as F

pedidos = spark.read.parquet("s3://datalake/pedidos/")

resumo = (pedidos
          .filter(F.col("status") == "pago")
          .withColumn("mes", F.date_format("criado_em", "yyyy-MM"))
          .groupBy("mes", "uf")
          .agg(F.sum("valor").alias("receita"),
               F.countDistinct("cliente_id").alias("clientes"))
          .orderBy("mes", "uf"))
```

## Seleção, filtro e agregação

`select` escolhe e renomeia colunas; `filter` (ou `where`) descarta linhas; `withColumn` cria ou substitui uma coluna; `groupBy` seguido de `agg` resume. As funções ficam em `pyspark.sql.functions`, e vale evitar `udf` em Python quando existe equivalente nativo — a função nativa roda dentro da JVM e não paga serialização.

```python
pedidos.select("id", "uf", F.col("valor").alias("total")).show(5)

pedidos.filter((F.col("valor") > 100) & (F.col("uf").isin("SP", "RJ")))

por_uf = pedidos.groupBy("uf").agg(
    F.count("*").alias("pedidos"),
    F.avg("valor").alias("ticket_medio"),
    F.max("criado_em").alias("ultimo_pedido"),
)
```

Repare no `&` entre condições, sempre com parênteses. O `and` do Python não funciona em expressões de coluna, porque ele tenta avaliar o objeto como booleano.

Junções seguem a mesma lógica de SQL:

```python
clientes = spark.read.parquet("s3://datalake/clientes/")
pedidos.join(clientes, on="cliente_id", how="left")
```

Quando as duas tabelas têm uma coluna com o mesmo nome e você quer manter ambas, use `left_on` e `right_on` ou renomeie antes. Evite `how="cross"` sem filtro: o produto cartesiano explode o volume.

## SQL temporário

Se a equipe pensa em SQL, não há motivo para traduzir tudo para métodos. Uma view temporária expõe o DataFrame ao catálogo da sessão:

```python
pedidos.createOrReplaceTempView("pedidos")

spark.sql("""
    SELECT uf,
           COUNT(*) AS pedidos,
           ROUND(AVG(valor), 2) AS ticket_medio
    FROM pedidos
    WHERE status = 'pago'
    GROUP BY uf
    ORDER BY pedidos DESC
""").show()
```

A view vive apenas naquela SparkSession. Para persistir no metastore e ser vista por outras sessões, o caminho é uma tabela gerenciada ou externa, o que envolve catálogo e governança — outro nível de decisão. Para exploração, a view temporária resolve.

Dá para misturar os dois mundos: consultar com SQL e continuar o pipeline com DataFrame, já que `spark.sql` devolve um DataFrame.

## Partições

Uma partição é a unidade de paralelismo: cada task processa uma. O número ideal depende do volume e do tamanho dos arquivos, mas a faixa prática costuma ficar entre 100 MB e 500 MB por partição.

```python
pedidos.rdd.getNumPartitions()

pedidos.repartition(200, "uf")   # redistribui por hash, com shuffle
pedidos.coalesce(8)              # junta partições, sem shuffle completo
```

`repartition` serve para aumentar o paralelismo ou redistribuir por uma chave. `coalesce` serve para reduzir antes de gravar e evitar centenas de arquivos pequenos. Na escrita, `partitionBy` cria diretórios por valor e permite que um filtro posterior leia só as pastas necessárias:

```python
(pedidos.write
   .mode("overwrite")
   .partitionBy("ano", "mes")
   .parquet("s3://datalake/vendas-por-mes/"))
```

Cuidado com cardinalidade alta: particionar por `cliente_id` gera milhares de pastas minúsculas. O particionamento é para colunas usadas em filtro e com poucos valores distintos.

## Cache e persistência

O cache guarda o resultado de um DataFrame na memória dos executores, com derramamento para disco se faltar espaço. Ele é **preguiçoso**: só materializa na primeira ação.

```python
resumo.cache()
resumo.count()        # materializa
resumo.show()         # usa o cache
resumo.unpersist()    # libera
```

Use quando o mesmo DataFrame alimenta várias ações ou quando um cálculo intermediário é caro e reutilizado, como uma junção grande. Não use em um pipeline linear, lido uma única vez: você paga memória sem ganho. E lembre que o cache é por aplicação — encerrou a sessão, acabou.

Para investigar, `df.explain(True)` mostra o plano com as decisões do otimizador, incluindo trocas de junção e poda de colunas. É a ferramenta mais direta antes de mexer em configuração.
