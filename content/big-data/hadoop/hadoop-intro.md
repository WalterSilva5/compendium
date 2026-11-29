---
id: "hadoop-intro"
category: "big-data"
course: "hadoop"
emoji: "🛢️"
title: "Hadoop: o ecossistema de dados"
summary: "Como HDFS, YARN e MapReduce permitem guardar e processar arquivos gigantes em máquinas comuns."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Descrever o papel do HDFS e a função de NameNode e DataNodes"
  - "Explicar o modelo de processamento do MapReduce"
  - "Reconhecer quando Hadoop faz sentido e quando é exagero"
takeaways:
  - "O HDFS divide arquivos em blocos replicados entre DataNodes"
  - "O NameNode guarda os metadados; os dados ficam nos DataNodes"
  - "MapReduce brilha em lotes grandes e tolera a falha de máquinas"
sources:
  - "hadoop.apache.org — Apache-2.0"
  - "hadoop.apache.org/docs — Apache-2.0 (referência; texto autoral)"
exercise: {"type":"quiz","question":"No HDFS, qual componente mantém o mapa de blocos e os metadados do sistema de arquivos?","hint":"Ele não guarda os dados em si, apenas sabe onde eles estão.","choices":["NameNode","DataNode","ResourceManager"],"answer":"NameNode","explanation":"O NameNode é o cérebro do HDFS: registra a árvore de diretórios e em quais DataNodes cada bloco está. Os DataNodes armazenam os blocos, e o ResourceManager pertence ao YARN."}
---

## O problema que o Hadoop resolve

Guardar um terabyte em um único servidor é caro e arriscado: se o disco falhar, o dado se foi; se a máquina não der conta, não há para onde crescer. O Hadoop nasceu de uma ideia diferente — em vez de comprar um equipamento enorme e confiável, usar muitas máquinas comuns e assumir que algumas vão falhar.

O projeto cresceu em três camadas que se complementam: o **HDFS** para armazenar, o **YARN** para distribuir recursos e o **MapReduce** para processar. Hoje o Hadoop raramente é usado sozinho — Spark, Hive e dezenas de ferramentas se apoiam nessa base —, mas entender essas peças explica boa parte do vocabulário de big data.

## HDFS por dentro

O Hadoop Distributed File System divide cada arquivo em **blocos** de tamanho fixo, 128 MB por padrão nas versões atuais. Cada bloco é gravado em um **DataNode**, e o sistema mantém cópias em outros nós — o fator de replicação padrão é três. Se uma máquina morre, o dado continua disponível em outra e o cluster se reequilibra sozinho.

Quem coordena tudo é o **NameNode**. Ele não transporta os dados: mantém em memória os metadados, ou seja, a árvore de diretórios e a localização de cada bloco. Os DataNodes conversam com ele por meio de heartbeats e relatórios de blocos.

```bash
hdfs dfs -mkdir -p /dados/vendas
hdfs dfs -put vendas-2026.csv /dados/vendas/
hdfs dfs -ls /dados/vendas
hdfs dfs -cat /dados/vendas/vendas-2026.csv | head
```

Repare que os comandos imitam o shell do Linux. A diferença é que o caminho aponta para o cluster, não para o disco local. O HDFS é otimizado para **gravar uma vez e ler muitas vezes**: arquivos são imutáveis, com exceção de append, e não é um bom lugar para um banco com atualizações linha a linha.

## MapReduce e YARN

O MapReduce resolve o processamento com duas etapas. A fase **map** lê cada pedaço do arquivo e produz pares chave-valor; a fase **reduce** recebe esses pares agrupados pela chave e os resume. Entre as duas acontece o **shuffle**, que ordena e transporta os dados pela rede até o redutor certo.

O YARN entra como gerente de recursos. Um **ResourceManager** central negocia CPU e memória, e cada máquina tem um **NodeManager** que inicia contêineres. Quando um nó cai no meio de uma tarefa, o YARN reexecuta aquela tarefa em outro lugar — a tolerância a falhas é parte do desenho, não um extra.

Essa abordagem escala para petabytes, mas cobra um preço: cada job tem latência de segundos a minutos, e o código Java costuma ser verboso. Por isso, cargas interativas migraram para o Spark, enquanto o MapReduce permanece em pipelines batch muito grandes e já estabilizados.

## Quando usar

Hadoop faz sentido quando o volume justifica um cluster, o dado chega em arquivos grandes e o processamento é em lote. Exemplos típicos: consolidar logs de vários servidores, limpar exportações enormes de sistemas legados e manter um data lake barato em disco.

Não faz sentido para um banco de 200 MB, para consultas que precisam responder em milissegundos ou para dados que mudam a todo instante linha a linha. Nesses casos, um PostgreSQL, um data warehouse gerenciado ou um banco de documentos resolvem com muito menos complexidade.

Um cluster mínimo de estudo pode rodar em modo pseudo-distribuído, com todos os papéis na mesma máquina. É a forma mais barata de praticar comandos do HDFS e escrever o primeiro job antes de encarar hardware de verdade.
