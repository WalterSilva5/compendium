---
id: "tdd"
category: "qualidade"
course: "testes"
emoji: "🔁"
title: "TDD na prática"
summary: "O ciclo red-green-refactor, um primeiro teste e o uso consciente de dublês."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Aplicar o ciclo red-green-refactor em passos pequenos"
  - "Escrever um teste que falha antes da implementação"
  - "Escolher entre stub, fake e mock com critério"
takeaways:
  - "O teste nasce vermelho para provar que ele sabe falhar"
  - "Green pede a solução mais simples, não a mais completa"
  - "Mock em excesso acopla o teste à implementação"
sources:
  - "junit.org/junit5 — EPL-2.0 (referência)"
  - "martinfowler.com (referência) — material autoral"
  - "site.mockito.org — MIT (referência)"
exercise: {"type":"quiz","question":"O que caracteriza a etapa red do TDD?","hint":"Ela vem antes de qualquer implementação.","choices":["Escrever um teste que falha para um comportamento ainda inexistente","Refatorar o código com a suíte verde","Escrever a implementação completa antes do teste"],"answer":"Escrever um teste que falha para um comportamento ainda inexistente","explanation":"No red, o teste é escrito primeiro e deve falhar pelo motivo certo; só então vem a implementação mínima para ficar verde."}
---

## O ciclo em três estados

TDD (Test-Driven Development) inverte a ordem habitual: o teste vem antes da implementação. O ciclo tem três passos curtos, repetidos muitas vezes.

1. **Red** — escreva um teste para o próximo comportamento, pequeno o suficiente para ser implementado em minutos. Rode e veja falhar pelo motivo certo: a funcionalidade não existe, não um erro de compilação bobo.
2. **Green** — escreva o código mais simples que faz o teste passar. Sem antecipar requisitos, sem "já que estou aqui".
3. **Refactor** — com a suíte verde, melhore nomes, remova duplicação, extraia métodos. Os testes garantem que o comportamento não mudou.

O ponto do Red não é sofrer: é provar que o teste é capaz de falhar. Um teste que nasce verde pode estar testando nada.

## Primeiro teste na prática

Requisito: aplicar 10% de desconto em compras a partir de R$ 100.

```java
class DescontoTest {

    @Test
    void aplicaDezPorCentoAPartirDeCemReais() {
        Desconto desconto = new Desconto();
        assertEquals(90.0, desconto.aplicar(100.0), 0.001);
    }
}
```

Rode: não compila, porque `Desconto` não existe. Crie a classe com o método devolvendo o valor sem desconto, e o teste falha com `expected 90.0 but was 100.0`. Agora implemente o mínimo:

```java
public class Desconto {
    public double aplicar(double valor) {
        if (valor >= 100.0) {
            return valor * 0.9;
        }
        return valor;
    }
}
```

Verde. O próximo teste cobre a fronteira: `aplicar(99.99)` deve devolver `99.99`. Se falhar, ajuste. Depois, um teste com valor zero e um negativo — e decida o comportamento, lançar exceção ou devolver zero, antes de codificar. Cada teste força uma decisão explícita.

Refatoração possível: trocar o número mágico `0.9` por uma constante nomeada e receber a taxa no construtor. Com os testes verdes, qualquer mudança é segura.

## Dublês de teste

Quando a unidade depende de algo lento ou imprevisível (banco, e-mail, gateway de pagamento), usa-se um **dublê**. Os principais:

- **Stub**: devolve respostas programadas. Útil para simular "cliente não encontrado".
- **Fake**: implementação simplificada que funciona, como um repositório em memória.
- **Mock**: objeto que registra chamadas e permite verificar interações com `verify`.

```java
@Test
void naoEnviaEmailQuandoOPagamentoFalha() {
    PagamentoGateway gateway = mock(PagamentoGateway.class);
    when(gateway.cobrar(any())).thenThrow(new PagamentoRecusadoException());

    assertThrows(PagamentoRecusadoException.class,
        () -> checkout.finalizar(pedido));

    verify(emailService, never()).enviar(any());
}
```

Prefira verificar **estado** (o resultado) a verificar interações. Mock em excesso acopla o teste à implementação: qualquer refatoração interna quebra a suíte mesmo sem mudar comportamento. E não mocke o que você não controla, como bibliotecas de terceiros — envolva atrás de uma interface sua.

## Quando o TDD não é a melhor ferramenta

TDD é excelente para regras de negócio com comportamento claro. Não é obrigatório em todo contexto:

- **Exploração e protótipos**: quando o requisito ainda está sendo descoberto, escrever teste antes congela suposições erradas.
- **Interface e layout**: verificação visual e usabilidade não se resolvem com asserção unitária.
- **Código legado sem pontos de entrada**: antes de testar comportamento, é preciso criar costuras; comece com testes de caracterização.
- **Configuração de framework**: testar que o Spring subiu tem valor, mas é teste de integração, não TDD.

Também não confunda TDD com cobertura: perseguir 100% gera testes de valor duvidoso. O objetivo é confiança para mudar, não um número no relatório.

## O hábito vale mais que a pureza

O ciclo funciona melhor em passos pequenos: se você passou mais de alguns minutos no Red, o teste está grande demais. Se precisou de muita implementação para ficar verde, divida o comportamento.

Em times, TDD combina com integração contínua: suíte rápida a cada push, falha cedo. E nem todo código precisa nascer assim — mas o núcleo do domínio, aquele que muda com frequência e sustenta o negócio, se beneficia muito.
