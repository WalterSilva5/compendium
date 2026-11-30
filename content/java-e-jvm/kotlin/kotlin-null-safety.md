---
id: "kotlin-null-safety"
category: "java-e-jvm"
course: "kotlin"
emoji: "🛡️"
title: "Null safety: nulos sob controle"
summary: "Tipos anuláveis com ?, chamadas seguras, Elvis e o let para encadear operações."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Declarar tipos anuláveis com ?"
  - "Acessar com segurança via ?. e ?:"
  - "Encadear operações com let"
takeaways:
  - "String não aceita null; String? aceita"
  - "?. só continua se não for nulo; ?: dá o plano B"
  - "!! existe, mas transfere o risco para você"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `nome?.length ?: 0` devolve quando nome é null?","hint":"?. para no null; ?: entra com o reserva.","choices":["null","0","Erro de compilação"],"answer":"0","explanation":"Com nome nulo, ?. interrompe e devolve null; o Elvis ?: substitui pelo valor à direita, 0."}
---

## O erro de um bilhão de dólares

Referências nulas causam uma fatia enorme dos crashes em Java — o famoso `NullPointerException`. Kotlin resolve na raiz: **o tipo diz se null é permitido**. `String` nunca é nulo; `String?` pode ser. O compilador barra na compilação o que em Java só explodia em produção.

```kotlin
var nome: String = "Ana"
// nome = null  // NÃO compila

var apelido: String? = null  // ok: o ? permite
```

## Chamada segura e Elvis

Para usar um anulável, prove que não é nulo — ou use os operadores:

```kotlin
println(apelido?.length)        // null, sem crash
println(apelido?.length ?: 0)   // 0 — plano B
```

O `?.` ("safe call") só continua a cadeia se o valor não for nulo. O `?:` ("Elvis") devolve o lado direito quando o esquerdo é nulo. Juntos, eles substituem a maioria dos `if (x != null)` do Java.

## Encadeando com let

```kotlin
apelido?.let {
    println("Apelido com ${it.length} letras")
}
```

O `let` executa o bloco só se o valor não for nulo, com `it` representando o valor já garantido. É o padrão para "se existir, faça isso" sem aninhar condicionais.

## O !! e quando (não) usá-lo

```kotlin
val tamanho = apelido!!.length  // compila, mas pode explodir
```

O `!!` afirma "eu garanto que não é nulo" — e o compilador acredita, transferindo o risco para você. Use apenas com prova real (um `isNullOrEmpty` logo acima, por exemplo); no resto, prefira `?.`, `?:` e `let`.

> Próximo passo: data classes — valor sem boilerplate.
