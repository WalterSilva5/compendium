---
id: "testes-intro"
category: "qualidade"
course: "testes"
emoji: "🧪"
title: "Testes de software"
summary: "Por que testar, a pirâmide de testes e o padrão Arrange-Act-Assert."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o valor de uma suíte automatizada"
  - "Distinguir teste unitário, de integração e de ponta a ponta"
  - "Estruturar testes com o padrão AAA"
takeaways:
  - "Testes permitem mudar o código com segurança"
  - "A base da pirâmide são testes unitários rápidos"
  - "Um teste deve preparar, agir e verificar um comportamento"
sources:
  - "junit.org/junit5 — EPL-2.0 (referência)"
  - "martinfowler.com (referência) — material autoral"
exercise: {"type":"quiz","question":"Em qual etapa do padrão AAA o método sob teste é executado?","hint":"É a etapa do meio, entre preparar e verificar.","choices":["Arrange","Act","Assert"],"answer":"Act","explanation":"Arrange prepara o cenário, Act executa a ação e Assert compara o resultado com o esperado."}
---

## Testar é construir uma rede de segurança

Um teste automatizado é um programa que exercita outro programa e compara o resultado com o esperado. Ele roda em segundos, sem intervenção manual, e falha de forma explícita quando algo muda de comportamento. A função principal não é provar que o código está certo — é permitir **mudar** o código sem medo.

Sem testes, cada refatoração é uma aposta: ninguém sabe o que quebrou até o cliente reclamar. Com uma suíte confiável, o desenvolvedor altera, roda e recebe a resposta em segundos. Testes também funcionam como documentação executável: mostram como a classe deve ser usada e quais casos são considerados importantes.

Um alerta: teste que passa não prova ausência de bugs. Ele prova que aquele cenário específico continua funcionando. Cobertura alta com asserções fracas dá uma falsa sensação de segurança.

## Unitário, integração e ponta a ponta

- **Teste unitário** exercita uma unidade isolada, como uma classe ou um método, sem banco, rede ou disco. Roda em milissegundos e aponta exatamente onde falhou.
- **Teste de integração** verifica a colaboração entre partes reais: repositório com banco, controller com HTTP, cliente com serviço externo. É mais lento e mais frágil, mas pega erros que o unitário não vê, como SQL inválido, serialização e configuração.
- **Teste de ponta a ponta** percorre o fluxo completo, da interface ao banco. Dá confiança sobre o todo, mas é caro, lento e difícil de diagnosticar.

A **pirâmide de testes** resume a proporção saudável: muitos unitários na base, menos integrações no meio, poucos testes de ponta a ponta no topo. O inverso — o cone de sorvete, com muitos testes caros e poucos unitários — produz uma suíte lenta que ninguém quer rodar.

## O padrão AAA

Todo teste legível tem três blocos:

1. **Arrange** (preparar): monta o cenário, cria objetos, define dados.
2. **Act** (agir): executa a única ação sob teste.
3. **Assert** (verificar): compara o resultado com o esperado.

```java
class CarrinhoTest {

    @Test
    void somaOsItensDoCarrinho() {
        // Arrange
        Carrinho carrinho = new Carrinho();
        carrinho.adicionar(new Item("Café", 20.0));
        carrinho.adicionar(new Item("Pão", 5.0));

        // Act
        double total = carrinho.total();

        // Assert
        assertEquals(25.0, total, 0.001);
    }
}
```

O nome do teste descreve o comportamento, não o método: `somaOsItensDoCarrinho` em vez de `testTotal`. O `0.001` é a tolerância na comparação de `double`, porque ponto flutuante não é exato.

Um teste deve verificar **um comportamento**. Vários `assert` sobre o mesmo resultado são aceitáveis; vários `act` no mesmo teste escondem qual ação falhou.

## Escrevendo testes que não mentem

Três vícios comuns:

- **Teste dependente de ordem ou de estado global**: passa sozinho, falha na suíte. Cada teste deve montar seu próprio cenário.
- **Teste que repete a implementação**: calcular o esperado com a mesma fórmula do código não verifica nada. Use valores conhecidos e simples.
- **Teste frágil a detalhes**: verificar texto exato de mensagem ou ordem interna quebra a cada refatoração. Prefira comportamento observável.

Também vale testar os caminhos de erro: entrada inválida, limites, lista vazia, `null`. É nesses casos que os bugs costumam morar.

## Por onde começar

Comece pelas regras de negócio: cálculos, validações, decisões. São o que mais dói quando quebra e o que menos depende de infraestrutura. Em Java, o JUnit 5 é o padrão: `@Test` marca o método, `assertEquals` e `assertThrows` fazem as verificações, e a IDE roda a classe inteira.

Não tente cobrir tudo de uma vez. Escolha uma classe central, escreva três ou quatro testes dos cenários principais e rode a suíte a cada mudança. O hábito vale mais que a meta de cobertura.
