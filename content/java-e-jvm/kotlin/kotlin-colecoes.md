---
id: "kotlin-colecoes"
category: "java-e-jvm"
course: "kotlin"
emoji: "🧮"
title: "Coleções funcionais"
summary: "Listas, sets e mapas com filter, map e operações de agregação encadeadas."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Diferenciar coleções mutáveis de imutáveis"
  - "Encadear filter, map e sorted"
  - "Agregar com sum, groupBy e associateBy"
takeaways:
  - "listOf/mapOf são imutáveis; MutableList permite alterar"
  - "filter + map resolvem a maioria dos processamentos"
  - "groupBy e associateBy organizam coleções por chave"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `listOf(3, 1, 2).sorted().filter { it > 1 }` devolve?","hint":"Aplique na ordem: ordenar, depois filtrar.","choices":["[2, 3]","[3, 2]","[1, 2, 3]"],"answer":"[2, 3]","explanation":"sorted() ordena para [1, 2, 3]; filter mantém os maiores que 1, resultando em [2, 3]."}
---

## Mutável vs. imutável

```kotlin
val fixa = listOf("a", "b")          // imutável
val livre = mutableListOf("a", "b")  // mutável
livre.add("c")
```

Por padrão, prefira as imutáveis (`listOf`, `setOf`, `mapOf`): o código fica mais previsível e seguro para compartilhar entre threads. Mutáveis entram quando a construção é incremental.

## O trio filter-map-sorted

```kotlin
val notas = listOf(7.5, 8.0, 6.5, 9.0, 5.0)

val resultado = notas
    .filter { it >= 7 }   // [7.5, 8.0, 9.0]
    .sorted()             // [7.5, 8.0, 9.0]
    .map { "Nota $it" }   // ["Nota 7.5", ...]
```

Cada operação devolve uma coleção nova — nada é alterado no lugar. O `it` é o parâmetro implícito do lambda de um argumento. Leia a cadeia como frase: "filtre as maiores que 7, ordene, formate".

## Organizando com groupBy

```kotlin
val palavras = listOf("ana", "beto", "bia", "carlos")
palavras.groupBy { it.first() }
// {a=[ana], b=[beto, bia], c=[carlos]}
```

`groupBy` monta um mapa da chave para a lista de itens; `associateBy` monta chave para item único (quando a chave não repete). São as respostas prontas para "agrupar por categoria" e "indexar por id".

## Agregando

`sum()`, `average()`, `maxOrNull()`, `count { condição }` fecham a conta sem laço. E quando a cadeia cresce, extraia para uma função com nome — legibilidade antes de esperteza.

> Fim do curso. Para backend na JVM, siga para Spring Boot; para sintaxe Java clássica, java-fundamentos.
