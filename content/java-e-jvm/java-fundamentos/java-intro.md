---
id: "java-intro"
category: "java-e-jvm"
course: "java-fundamentos"
emoji: "☕"
title: "Introdução ao Java"
summary: "JVM, JDK e JRE, o caminho do fonte ao bytecode e o primeiro programa."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Diferenciar JVM, JRE e JDK"
  - "Compilar e executar um programa Java"
  - "Reconhecer os tipos primitivos e a estrutura do main"
takeaways:
  - "O código-fonte vira bytecode antes de rodar na JVM"
  - "O JDK inclui o compilador javac; o JRE só executa"
  - "Todo programa começa no método main"
sources:
  - "docs.oracle.com/en/java — referência; material autoral, sem cópia"
  - "openjdk.org — GPLv2+CE (referência)"
exercise: {"type":"quiz","question":"Qual componente do ecossistema Java inclui o compilador javac?","hint":"Pense em quem desenvolve, não em quem apenas executa.","choices":["JVM","JRE","JDK"],"answer":"JDK","explanation":"O JDK contém o JRE e as ferramentas de desenvolvimento, entre elas o javac; a JVM apenas executa bytecode."}
---

## Três peças que costumam ser confundidas

Java é ao mesmo tempo uma linguagem e uma plataforma. Para entender como o código sai do editor e chega ao terminal, vale separar três nomes que aparecem juntos em toda instalação.

A **JVM** (Java Virtual Machine) é o programa que executa o bytecode. Ela é específica de cada sistema operacional: existe uma JVM para Linux, uma para Windows, uma para macOS. É essa camada que sustenta a promessa de escrever uma vez e rodar em qualquer lugar — o mesmo arquivo `.class` roda em qualquer JVM compatível.

O **JRE** (Java Runtime Environment) é a JVM mais as bibliotecas padrão necessárias para executar programas. O **JDK** (Java Development Kit) é o JRE mais as ferramentas de desenvolvimento, entre elas o compilador `javac`. Regra prática: para rodar, JRE; para compilar e desenvolver, JDK. Na dúvida, instale o JDK.

## Do fonte ao bytecode

O arquivo que você escreve tem extensão `.java` e é texto puro. O compilador `javac` traduz esse texto para **bytecode**, um formato intermediário que a JVM entende, gravado em um arquivo `.class`.

```bash
javac Ola.java   # gera Ola.class
java Ola         # inicia a JVM e executa a classe
```

Repare que o comando `java` recebe o nome da **classe**, sem `.class`. Se o código estiver em um pacote (`package br.com.loja;`), a classe é referenciada pelo nome completo: `br.com.loja.Ola`. Desde o Java 11 também é possível rodar um único arquivo fonte direto com `java Ola.java`, sem compilar à parte — útil para testes rápidos, não para projetos.

## O primeiro programa

```java
public class Ola {
    public static void main(String[] args) {
        System.out.println("Olá, mundo!");
    }
}
```

O método `main` é o ponto de entrada. A assinatura diz muita coisa: `public` permite que a JVM o chame de fora da classe; `static` significa que ele pertence à classe, não a uma instância; `void` indica que não devolve valor; e `String[] args` recebe os argumentos passados na linha de comando. `System.out.println` escreve uma linha na saída padrão.

Em Java, cada arquivo público deve ter o nome da classe: `Ola.java` contém `public class Ola`. Chaves delimitam blocos e o ponto e vírgula encerra instruções.

## Tipos e variáveis

Java é **estaticamente tipado**: toda variável tem um tipo conhecido em tempo de compilação. Os tipos primitivos mais usados no dia a dia são `int` (inteiro de 32 bits), `long` (64 bits), `double` (decimal de 64 bits), `boolean` (verdadeiro ou falso) e `char` (um caractere Unicode). Há ainda `byte`, `short` e `float`, menores e reservados a casos específicos.

```java
int quantidade = 3;
double preco = 19.90;
boolean ativo = true;
String nome = "Café";
double total = quantidade * preco;
```

`String` não é primitivo: é uma classe da biblioteca padrão e é imutável — métodos como `toUpperCase()` devolvem uma nova string em vez de alterar a original. Desde o Java 10, `var` permite inferir o tipo de variáveis locais (`var total = 59.70;`), mas o tipo continua fixo: o compilador apenas evita que você o repita.

## Convenções que evitam ruído

Classes usam `PascalCase` (`ContaCorrente`), variáveis e métodos usam `camelCase` (`saldoDisponivel`, `calcularTotal`), constantes usam maiúsculas com sublinhado. Indentação de quatro espaços é o padrão da comunidade e o que você encontra em quase todo projeto.

Vale conferir a versão instalada com `java -version` e `javac -version`. As versões LTS recentes — 21 e 25 — são escolhas seguras para começar, porque recebem correções por mais tempo. A partir daqui, o próximo passo é modelar dados com classes, assunto da próxima aula.
