---
id: "hadoop-mapreduce"
category: "big-data"
course: "hadoop"
emoji: "🛢️"
title: "MapReduce na prática"
summary: "O caminho de um job, do map ao reduce, com o clássico exemplo de contagem de palavras em Java."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Descrever as fases map, shuffle e reduce de um job"
  - "Escrever um job de contagem de palavras com a API Hadoop"
  - "Ajustar combiner, número de reducers e tratamento de chaves desbalanceadas"
takeaways:
  - "O mapper emite pares chave-valor sem saber quem vai lê-los"
  - "O shuffle particiona, ordena e agrupa por chave antes do reduce"
  - "Combiner reduz tráfego, mas só vale para operações associativas"
sources:
  - "hadoop.apache.org/docs/current/mapreduce-tutorial.html — Apache-2.0 (referência; texto e código autorais)"
  - "hadoop.apache.org/docs/current/hadoop-mapreduce-client — Apache-2.0"
exercise: {"type":"quiz","question":"Em que momento os pares com a mesma chave passam a ser entregues juntos ao reducer?","hint":"É a etapa entre o map e o reduce, que envolve rede, partição e ordenação.","choices":["No shuffle","Na leitura do HDFS","Na escrita do resultado final"],"answer":"No shuffle","explanation":"O shuffle coleta a saída dos mappers, particiona por chave, ordena e agrupa os valores. O reducer só recebe uma chave por vez, já com todos os valores correspondentes."}
---

## Do mapa ao redutor

Um job MapReduce é uma receita em três tempos. O **map** recebe um registro de entrada e devolve zero ou mais pares `(chave, valor)`. O **shuffle** organiza esses pares por chave. O **reduce** recebe uma chave e a lista de todos os valores associados, produzindo o resultado final.

O contrato é simples justamente para permitir paralelismo. Cada mapper processa uma parte do arquivo sem conhecer os demais; cada reducer processa um subconjunto de chaves sem depender dos outros. O framework cuida de dividir a entrada, mover os dados pela rede, ordenar e reexecutar tarefas que falharem.

Vale fixar uma regra: **o tipo de saída do mapper precisa casar com o tipo de entrada do reducer**. O compilador não verifica isso, então um `Text` no map e um `LongWritable` no reduce só aparecem como erro em tempo de execução.

## O shuffle em detalhe

O shuffle é a parte cara. A saída de cada mapper fica em um buffer de memória; quando enche, é derramada em disco já **particionada** e **ordenada**. A partição padrão é o hash da chave módulo o número de reducers, o que garante que a mesma chave sempre caia no mesmo destino.

Cada reducer então busca pela rede os pedaços que lhe pertencem, junta os arquivos ordenados e percorre as chaves em ordem. É por isso que a entrada do reducer é `Iterable<IntWritable>` e não uma lista: os valores chegam em fluxo, sem necessariamente caber na memória.

```text
map:        (a,1) (b,1) (a,1) (c,1)
partição:     0     1     0     0
reduce 0:  a -> [1,1]   c -> [1]
reduce 1:  b -> [1]
saída:     a 2   b 1   c 1
```

Três consequências práticas: o número de reducers define o número de arquivos de saída; chaves muito frequentes concentram carga em um único reducer; e o custo de rede cresce com o volume intermediário. As duas últimas explicam a maioria dos jobs lentos.

## Contagem de palavras em Java

O exemplo canônico cabe em poucas classes. O mapper quebra a linha em palavras e emite `1` para cada uma; o reducer soma os valores da mesma chave.

```java
public class ContadorPalavras {

  public static class Mapa extends Mapper<LongWritable, Text, Text, IntWritable> {
    private static final IntWritable UM = new IntWritable(1);
    private final Text palavra = new Text();

    @Override
    protected void map(LongWritable chave, Text linha, Context ctx)
        throws IOException, InterruptedException {
      for (String token : linha.toString().toLowerCase().split("\\W+")) {
        if (!token.isEmpty()) {
          palavra.set(token);
          ctx.write(palavra, UM);
        }
      }
    }
  }

  public static class Reduz extends Reducer<Text, IntWritable, Text, IntWritable> {
    private final IntWritable total = new IntWritable();

    @Override
    protected void reduce(Text chave, Iterable<IntWritable> valores, Context ctx)
        throws IOException, InterruptedException {
      int soma = 0;
      for (IntWritable valor : valores) {
        soma += valor.get();
      }
      total.set(soma);
      ctx.write(chave, total);
    }
  }

  public static void main(String[] args) throws Exception {
    Job job = Job.getInstance(new Configuration(), "contagem de palavras");
    job.setJarByClass(ContadorPalavras.class);
    job.setMapperClass(Mapa.class);
    job.setCombinerClass(Reduz.class);
    job.setReducerClass(Reduz.class);
    job.setOutputKeyClass(Text.class);
    job.setOutputValueClass(IntWritable.class);
    FileInputFormat.addInputPath(job, new Path(args[0]));
    FileOutputFormat.setOutputPath(job, new Path(args[1]));
    System.exit(job.waitForCompletion(true) ? 0 : 1);
  }
}
```

O combiner roda no próprio mapper, antes do shuffle, e aplica a mesma soma localmente: em vez de enviar dez `(a,1)`, envia um `(a,10)`. Ele é opcional e só pode ser usado quando a operação é associativa e comutativa — soma e máximo servem, média não serve.

Para executar, empacote em um JAR e envie:

```bash
hadoop jar contador.jar ContadorPalavras /dados/textos /dados/saida
```

O diretório de saída **não pode existir**. O Hadoop falha de propósito para evitar sobrescrever resultados.

## Ajustes que mudam o desempenho

O número padrão de reducers é 1, o que joga todo o shuffle em uma máquina. Aumentar ajuda quando há muitas chaves distintas:

```bash
-D mapreduce.job.reduces=8
```

Já o combiner deve ser o primeiro recurso a considerar: ele corta o volume que atravessa a rede sem mudar o resultado. Um partitioner personalizado ajuda quando uma chave domina o volume, distribuindo o excesso por vários reducers.

Conteúdos desbalanceados também pedem atenção. Se 80% das linhas têm a mesma chave, nenhum reducer termina antes do vizinho. As saídas possíveis são dividir a chave com um sufixo aleatório e somar em um segundo job, ou repensar o modelo para não agregar por uma chave tão concentrada.

## Quando o job não escala

Se o job demora horas, meça antes de chutar. A interface do ResourceManager e os **counters** mostram registros lidos, pares emitidos, bytes embaralhados e tempo por fase. Um volume enorme de saída de map com pouca entrada indica leitura repetida; um reduce desproporcional indica skew.

Para cargas que precisam de mais de um job, o Hadoop permite encadear dependências. Mas se o problema é iterativo — treinar um modelo, refinar um grafo —, o custo de gravar cada etapa em disco pesa. Nesse cenário, o Spark, que mantém dados em memória entre etapas, costuma ser a escolha mais direta.
