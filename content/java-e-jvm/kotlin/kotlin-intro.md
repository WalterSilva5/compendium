---
id: "kotlin-intro"
category: "java-e-jvm"
course: "kotlin"
emoji: "🟣"
title: "Kotlin: Java sem a burocracia"
summary: "Onde Kotlin roda, como compilar o primeiro programa e as diferenças de sintaxe que mais aliviam."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Compilar e executar um programa Kotlin"
  - "Declarar variáveis com val e var"
  - "Usar string templates e when"
takeaways:
  - "val é imutável; var permite reatribuição"
  - "String templates dispensam concatenação"
  - "when substitui switch com mais poder"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual a diferença entre val e var?","hint":"Pense em leitura versus escrita.","choices":["val é mais rápido","val cria referência imutável; var permite reatribuir","São sinônimos"],"answer":"val cria referência imutável; var permite reatribuir","explanation":"val só recebe valor uma vez (como final do Java); var permite reatribuição. Prefira val por padrão."}
---

## A mesma JVM, menos cerimônia

Kotlin compila para o mesmo bytecode do Java e roda nos mesmos lugares — inclusive misturado com Java no mesmo projeto. A diferença está na linguagem: menos boilerplate, nulos tratados pelo compilador e recursos modernos sem esperar a próxima versão do Java.

```kotlin
fun main() {
    println("Olá, mundo!")
}
```

Sem classe obrigatória, sem `public static void`: `fun` declara a função e `main` é a entrada. Para compilar e rodar (com o compilador instalado):

```bash
kotlinc ola.kt -include-runtime -d ola.jar
java -jar ola.jar
```

## val, var e inferência

```kotlin
val nome = "Ana"   // imutável
var pontos = 0     // mutável
pontos += 1
```

O tipo é inferido — `nome` é `String`, `pontos` é `Int` — e a anotação explícita (`val idade: Int = 34`) aparece só quando ajuda a leitura. Regra prática: `val` sempre, `var` quando provado necessário.

## Templates e when

```kotlin
println("Olá, $nome! Você tem $pontos pontos")
```

String templates com `$` dispensam concatenação com `+`. E o primo do `switch`:

```kotlin
val nivel = when (pontos) {
    0 -> "iniciante"
    in 1..9 -> "intermediário"
    else -> "avançado"
}
```

O `when` compara valores, intervalos (`in 1..9`) e tipos — e, como expressão, devolve o resultado direto para a variável.

> Próximo passo: null safety — o fim do NullPointerException.
