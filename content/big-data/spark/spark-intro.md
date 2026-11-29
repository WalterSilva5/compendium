---
id: "spark-intro"
category: "big-data"
course: "spark"
emoji: "⚡"
title: "Apache Spark"
summary: "O motor distribuído que combina SQL, streaming e machine learning com a mesma API e execução em memória."
level: "iniciante"
minutes: 11
order: 1
symbol: ""
objectives:
  - "Explicar o que o Spark faz e como ele se diferencia do MapReduce"
  - "Comparar RDD, DataFrame e Dataset"
  - "Criar uma SparkSession e entender o que é um job"
takeaways:
  - "Transformações são preguiçosas; só uma ação dispara trabalho"
  - "O DataFrame é a API recomendada: schema, otimizador e SQL"
  - "Um job vira estágios e tarefas, um por partição"
sources:
  - "spark.apache.org/docs/latest — Apache-2.0 (referência; texto e código autorais)"
  - "spark.apache.org/docs/latest/api/python — Apache-2.0"
exercise: {"type":"quiz","question":"Qual chamada efetivamente dispara a execução de um pipeline Spark?","hint":"Transformações como select e filter apenas montam o plano.","choices":["Uma ação, como show ou count","Um select seguido de filter","A criação da SparkSession"],"answer":"Uma ação, como show ou count","explanation":"O Spark monta um plano lógico e só o executa quando encontra uma ação. show, count, collect e write são exemplos que disparam um job."}
---

## O que o Spark faz diferente

O Spark é um motor de processamento distribuído que roda sobre um cluster e oferece a mesma base para consultas SQL, pipelines de dados, streaming e machine learning. A promessa central é manter dados intermediários em memória e construir um plano de execução otimizado antes de sair lendo arquivos — algo que o MapReduce clássico, com sua gravação em disco entre cada job, não fazia.

Na prática, isso significa que uma sequência de filtros e agregações não vira vários programas separados. O Spark lê o grafo de operações, remove etapas desnecessárias, escolhe a ordem das junções e só então distribui o trabalho. O resultado é menos I/O e mais uso de CPU.

Ele não substitui o armazenamento: os dados continuam em HDFS, S3, Delta Lake, Parquet ou bancos. O Spark é a camada que lê, transforma e grava.

## Driver, executores e o cluster

Toda aplicação tem um **driver**, o processo onde o seu código roda e onde o plano é montado. O driver conversa com um gerenciador de cluster — YARN, Kubernetes ou o modo standalone — para pedir **executores**, que são processos com CPU e memória onde as tarefas realmente acontecem.

O fluxo de execução tem três níveis. Uma **ação** dispara um **job**. O job é dividido em **stages** nos pontos em que há shuffle, como `groupBy` ou `join`. Cada stage vira **tasks**, uma por partição de dados. Se algo falha, o Spark reexecuta apenas a task perdida, usando a linhagem das transformações para reconstruir o que faltou.

Entender essa hierarquia ajuda a ler a interface web do Spark: lá aparecem jobs, stages e tasks com tempo e volume de shuffle. Um número alto de tasks pequenas gera overhead; poucas tasks enormes geram falta de paralelismo.

## RDD, DataFrame e Dataset

O **RDD** é a abstração original: uma coleção distribuída de objetos, imutável, com transformações como `map` e `filter`. Ele dá controle total, mas não tem schema e não passa pelo otimizador. Em Python, cada objeto ainda precisa ser serializado, o que encarece o trânsito.

O **DataFrame** organiza os dados em colunas nomeadas, como uma tabela. Por trás, o plano passa pelo **Catalyst**, que reordena filtros, corta colunas não usadas e escolhe estratégias de junção. É a API recomendada para quase tudo.

```python
from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = (SparkSession.builder
         .appName("primeiro-spark")
         .master("local[*]")
         .getOrCreate())

df = spark.read.csv("/dados/vendas.csv", header=True, inferSchema=True)
df.printSchema()
df.show(5)
```

O **Dataset** é tipado e existe em Scala e Java; em Python, o DataFrame já é a forma disponível. Para quem vem de SQL, há ainda a possibilidade de registrar uma view temporária e consultar com `spark.sql`.

## Transformações e ações

A distinção mais importante do dia a dia é entre transformação e ação. `select`, `filter`, `withColumn` e `join` são **preguiçosas**: devolvem um novo DataFrame sem tocar nos dados. `show`, `count`, `collect` e `write` são **ações**: aí o Spark executa o plano acumulado.

```python
resumo = (df.filter(F.col("valor") > 0)
            .groupBy("uf")
            .agg(F.sum("valor").alias("total"),
                 F.count("*").alias("pedidos")))
# nada foi executado ainda

resumo.show()      # aqui nasce um job
resumo.write.parquet("/dados/saida/por-uf")
```

Essa preguiça é o que permite otimizar. Se você filtra antes de agregar, o Catalyst empurra o filtro para a leitura do arquivo e lê menos dados. Se você chama `count()` e depois `show()` no mesmo DataFrame sem cache, o Spark lê a fonte duas vezes.

Para rodar em cluster, o mesmo código é enviado com `spark-submit`, e o `master` deixa de ser `local[*]`:

```bash
spark-submit --master yarn --deploy-mode cluster resumo.py
```

## Quando vale a pena

O Spark brilha quando o volume não cabe em uma máquina ou quando o processamento precisa de muitas CPUs por horas. Também é uma boa escolha quando o time já usa Parquet e quer um caminho único para batch e streaming.

Já para 50 MB de dados, um Pandas ou um DuckDB resolve mais rápido e sem infraestrutura. E para consultas concorrentes de baixa latência, um data warehouse costuma responder melhor do que subir um cluster a cada consulta. A decisão passa menos por moda e mais por volume, latência exigida e custo operacional.
