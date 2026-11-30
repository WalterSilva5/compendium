---
id: "kotlin-data-classes"
category: "java-e-jvm"
course: "kotlin"
emoji: "📦"
title: "Data classes: valor sem boilerplate"
summary: "Modelar dados com data class, copiar com copy() e desestruturar com componentN."
level: "iniciante"
minutes: 10
order: 3
symbol: ""
objectives:
  - "Criar data classes com propriedades no construtor"
  - "Copiar com alterações via copy()"
  - "Desestruturar em variáveis"
takeaways:
  - "data class gera equals, toString e copy de graça"
  - "copy() cria variação sem mutar o original"
  - "Desestruturação funciona com component1, component2…"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `usuario.copy(email = \"novo@ex.com\")` faz?","hint":"copy + argumento nomeado.","choices":["Altera o email do original","Cria um novo objeto igual, só com o email trocado","Apaga o objeto original"],"answer":"Cria um novo objeto igual, só com o email trocado","explanation":"copy() clona com as alterações nomeadas; o original continua intacto — imutabilidade prática sem esforço."}
---

## O fim do POJO gigante

Em Java, uma classe de valor (usuário com nome e email) exige construtor, getters, `equals`, `hashCode` e `toString` — dezenas de linhas. Em Kotlin, uma:

```kotlin
data class Usuario(val nome: String, val email: String)
```

O compilador gera `equals` (compara conteúdo, não referência), `hashCode`, `toString` legível e `copy`. Duas instâncias com os mesmos dados são **iguais** — o comportamento certo para valores.

## Copiando com mudanças

```kotlin
val ana = Usuario("Ana", "ana@ex.com")
val anaNova = ana.copy(email = "ana.nova@ex.com")
```

`copy()` clona trocando só os campos nomeados. O original não muda — padrão ideal para estados imutáveis em UI e para atualizações seguras em concorrência.

## Desestruturando

```kotlin
val (nome, email) = ana
println("$nome <$email>")
```

Cada propriedade vira `componentN` (`component1`, `component2`…) e a desestruturação distribui em variáveis de uma vez. Funciona também em retornos de função e em `for` sobre mapas:

```kotlin
for ((chave, valor) in mapOf("a" to 1)) {
    println("$chave = $valor")
}
```

> Próximo passo: coleções funcionais — filter, map e companhia.
