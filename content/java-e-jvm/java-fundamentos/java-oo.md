---
id: "java-oo"
category: "java-e-jvm"
course: "java-fundamentos"
emoji: "🧩"
title: "Classes, objetos e herança"
summary: "Modelar com classes, proteger o estado e reaproveitar comportamento com herança e polimorfismo."
level: "iniciante"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Criar classes com construtores e estado válido"
  - "Aplicar encapsulamento com atributos privados"
  - "Usar herança e polimorfismo sem duplicar código"
takeaways:
  - "Classe é o molde; objeto é a instância criada com new"
  - "Encapsulamento protege invariantes, não apenas esconde campos"
  - "O método executado depende do objeto, não do tipo da variável"
sources:
  - "docs.oracle.com/en/java — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"Por que declarar os atributos de uma classe como private?","hint":"O objetivo é impedir alterações que quebrem as regras da classe.","choices":["Para restringir o acesso direto e proteger as regras da classe","Para impedir que a classe tenha subclasses","Para reduzir o uso de memória em tempo de execução"],"answer":"Para restringir o acesso direto e proteger as regras da classe","explanation":"private impede o acesso direto de fora da classe, permitindo que ela valide e controle as próprias mudanças de estado."}
---

## Classe é o molde, objeto é a coisa

Uma classe descreve **estado** (atributos) e **comportamento** (métodos). O objeto é uma instância criada com `new`, com seus próprios valores.

```java
Conta a = new Conta("Ana", 100.0);
Conta b = new Conta("Bruno", 50.0);
```

`a` e `b` são variáveis de referência: guardam o endereço do objeto, não o objeto em si. Por isso `Conta c = a;` faz `c` apontar para o mesmo objeto — alterações feitas por um aparecem no outro. Comparar com `==` verifica se as referências são iguais; comparar conteúdo exige um método como `equals`.

## Construtor: nascer com estado válido

O construtor tem o nome da classe e não declara tipo de retorno. Serve para exigir o que o objeto precisa para existir e impedir instâncias pela metade.

```java
public class Conta {
    private final String titular;
    private double saldo;

    public Conta(String titular, double saldoInicial) {
        if (titular == null || titular.isBlank()) {
            throw new IllegalArgumentException("titular obrigatório");
        }
        this.titular = titular;
        this.saldo = saldoInicial;
    }
}
```

`this` diferencia o atributo do parâmetro de mesmo nome. `final` no titular significa que ele só pode ser atribuído uma vez — dentro do construtor. Se você não escreve nenhum construtor, o compilador gera um vazio; ao escrever um com parâmetros, o vazio deixa de existir.

## Encapsulamento

Campos `private` escondem detalhes e deixam a classe controlar suas invariantes. Em vez de expor `saldo` para qualquer código alterar, expõem-se operações:

```java
public void depositar(double valor) {
    if (valor <= 0) throw new IllegalArgumentException("valor deve ser positivo");
    saldo += valor;
}

public double getSaldo() {
    return saldo;
}
```

Getters e setters não são um fim em si. Um setter que aceita qualquer valor apenas troca o acesso direto por um método — a validação é o que dá sentido ao encapsulamento. Prefira métodos que expressem intenção (`sacar`, `transferir`) a `setSaldo`.

Um efeito valioso do encapsulamento é a liberdade de mudar a implementação. Se ninguém de fora depende do campo `saldo`, você pode trocar o cálculo, adicionar cache ou registrar auditoria sem alterar a assinatura pública. Quanto menor a superfície exposta, menor o custo de evoluir.

## Herança: reutilizar com relação de identidade

`extends` cria uma subclasse que herda atributos e métodos acessíveis. A relação precisa ser genuína: `ContaCorrente` **é uma** `Conta`.

```java
public class ContaCorrente extends Conta {
    private final double limite;

    public ContaCorrente(String titular, double saldo, double limite) {
        super(titular, saldo);
        this.limite = limite;
    }

    @Override
    public void sacar(double valor) {
        if (valor <= getSaldo() + limite) {
            super.sacar(valor);
        } else {
            throw new IllegalStateException("limite excedido");
        }
    }
}
```

`super(...)` chama o construtor da base e deve ser a primeira instrução. `@Override` é opcional para o compilador, mas obrigatório na prática: se você errar a assinatura, o compilador acusa em vez de criar um método novo em silêncio. Java não tem herança múltipla de classes; para combinar capacidades, use interfaces.

## Polimorfismo

Uma variável do tipo da base pode apontar para qualquer subclasse. A chamada é decidida pelo **tipo do objeto** em tempo de execução, não pelo tipo da variável:

```java
Conta conta = new ContaCorrente("Carla", 100.0, 500.0);
conta.sacar(300.0); // executa o sacar da ContaCorrente
```

O tipo da variável limita o que pode ser chamado (`conta.getLimite()` não compila), mas o método executado é o da classe real. Isso permite escrever código genérico: um método `processar(Conta c)` funciona para qualquer subclasse sem `if` por tipo. Interfaces levam a ideia mais longe, ao definir um contrato sem implementação — e são a base de boa parte do ecossistema Java.

Herança não é a única forma de reaproveitar código. Quando a relação não for "é um", **composição** costuma ser melhor: uma classe guarda outra e delega comportamento. `Pedido` não é um `Cliente`, mas tem um. Composição evita hierarquias profundas, reduz o acoplamento e facilita trocar a implementação em testes. Use herança quando o polimorfismo for realmente necessário; nos demais casos, prefira compor.
