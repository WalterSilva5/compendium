---
id: "java-colecoes"
category: "java-e-jvm"
course: "java-fundamentos"
emoji: "🗃️"
title: "Coleções e streams"
summary: "Escolher entre List, Set e Map, usar generics e processar dados com streams."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Escolher a coleção adequada para cada problema"
  - "Usar generics para ganhar segurança em tempo de compilação"
  - "Compor pipelines com filter, map e reduce"
takeaways:
  - "List mantém ordem, Set elimina duplicatas, Map associa chave e valor"
  - "Streams são preguiçosos até a operação terminal"
  - "Laço simples ainda é a melhor escolha para efeitos colaterais"
sources:
  - "docs.oracle.com/javase/tutorial/collections — referência; material autoral, sem cópia"
  - "dev.java — referência; material autoral"
exercise: {"type":"quiz","question":"Qual operação de stream transforma cada elemento em outro valor?","hint":"O nome sugere converter um item em outro.","choices":["map","filter","reduce"],"answer":"map","explanation":"map aplica uma função a cada elemento e produz um novo stream com os resultados; filter seleciona e reduce combina."}
---

## Três contratos antes das classes

A biblioteca de coleções do Java organiza tudo em interfaces. `List` mantém ordem e permite acesso por índice; `Set` não aceita duplicatas; `Map` associa chaves únicas a valores. Você programa contra a interface e escolhe a implementação pela operação que domina.

```java
List<String> fila = new ArrayList<>();
Set<String> tags = new HashSet<>();
Map<String, Integer> idades = new HashMap<>();
```

`ArrayList` é a lista padrão: acesso por índice rápido, inserção no meio custosa. `HashSet` é o conjunto padrão, com ordem imprevisível; `LinkedHashSet` preserva a ordem de inserção e `TreeSet` mantém os elementos ordenados. Para mapas vale a mesma lógica: `HashMap`, `LinkedHashMap` e `TreeMap`.

Escolher bem é menos sobre decorar classes e mais sobre conhecer as operações. Precisa acessar por posição e manter a ordem de chegada? `List`. Precisa garantir que o mesmo elemento não entre duas vezes? `Set`. Precisa responder rapidamente qual valor está associado a uma chave? `Map`, que em `HashMap` tem busca média constante. Trocar a implementação depois é fácil quando o código usa a interface; o que não se troca sem dor é a decisão de contrato.

## Generics: o compilador do seu lado

`List<String>` declara que a lista só aceita strings. O compilador rejeita `lista.add(42)` e não é preciso converter o resultado de `get`:

```java
List<String> nomes = new ArrayList<>();
nomes.add("Ana");
String primeiro = nomes.get(0); // sem cast
```

Antes dos generics, tudo era `Object` e o erro aparecia em tempo de execução, com `ClassCastException`. Generics movem esse erro para a compilação, onde ele é barato de corrigir. Tipos primitivos não podem ser parâmetros: usa-se a classe equivalente (`Integer`, `Double`, `Boolean`), e o compilador faz boxing e unboxing automaticamente.

`List.of(...)` cria uma lista imutável — tentar `add` lança `UnsupportedOperationException`. É uma boa forma de expor dados sem permitir alteração por quem recebe.

## Streams: um pipeline, não uma coleção

Um stream não guarda dados: ele descreve uma sequência de operações sobre uma fonte. O pipeline tem três partes: a fonte, as operações intermediárias (preguiçosas) e a operação terminal, que dispara o trabalho.

```java
List<String> nomes = List.of("Ana", "Bruno", "Carla", "Diego");

List<String> comA = nomes.stream()
    .filter(n -> n.startsWith("A"))
    .map(String::toUpperCase)
    .toList();
```

`filter` descarta elementos; `map` transforma; nada roda até `toList()`. Isso permite compor sem criar listas intermediárias. `String::toUpperCase` é uma referência de método, atalho para `n -> n.toUpperCase()`. Outras operações intermediárias úteis são `sorted`, `distinct`, `limit` e `skip`; todas continuam preguiçosas e podem ser encadeadas na ordem que fizer sentido para o problema.

## map, filter e reduce

- `map`: um para um. `nomes.stream().map(String::length)` produz um stream de inteiros.
- `filter`: seleciona pelo predicado. `filter(n -> n.length() > 4)`.
- `reduce`: combina tudo em um valor. `numeros.stream().reduce(0, Integer::sum)` soma a partir do zero.

Para agregações simples, prefira os streams primitivos, que evitam boxing: `numeros.stream().mapToInt(Integer::intValue).sum()`. Para agrupar:

```java
Map<Integer, List<String>> porTamanho = nomes.stream()
    .collect(Collectors.groupingBy(String::length));
```

`collect` é a operação terminal mais flexível: `toList`, `toSet`, `joining(", ")`, `groupingBy`, `partitioningBy`. Cada uma devolve uma coleção ou um valor, encerrando o pipeline.

## Quando um laço é melhor

Streams brilham em transformação e leitura encadeada. Não são a resposta para tudo: um `for` com `break`, acumuladores mutáveis ou efeitos colaterais (escrever em arquivo, chamar serviço) costuma ficar mais claro no laço. Também há custo de montar o pipeline em trechos minúsculos dentro de loops críticos.

Regra prática: se o código diz **o que** quer obter de uma coleção, stream; se diz **como** percorrer passo a passo, laço. As duas formas convivem no mesmo projeto sem problema.
