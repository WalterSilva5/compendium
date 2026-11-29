---
id: "rust-ownership"
category: "programacao"
course: "rust"
emoji: "🔐"
title: "Ownership e borrow"
summary: "Quem é dono de cada valor, quando ocorre um move e como empréstimos mantêm a memória segura."
level: "intermediário"
minutes: 13
order: 2
symbol: ""
objectives:
  - "Explicar a regra de um único dono por valor"
  - "Diferenciar move de clone e de cópia"
  - "Aplicar as regras de empréstimo imutável e mutável"
takeaways:
  - "Cada valor tem exatamente um dono; ao sair do escopo, ele é liberado"
  - "Atribuir uma String move o valor; usar a origem depois é erro"
  - "Você pode ter várias referências imutáveis ou uma mutável, não ambas"
sources:
  - "doc.rust-lang.org/book — MIT/Apache-2.0"
  - "doc.rust-lang.org/reference — MIT/Apache-2.0"
exercise: {"type":"quiz","question":"Depois de `let s2 = s1;`, com s1 do tipo String, o que acontece?","hint":"String não implementa Copy; ela possui um buffer no heap.","choices":["s1 é movida e não pode mais ser usada","s1 e s2 passam a compartilhar o mesmo buffer","s1 é copiada automaticamente e segue válida"],"answer":"s1 é movida e não pode mais ser usada","explanation":"A atribuição move a posse do buffer para s2; o compilador rejeita qualquer uso de s1 depois disso."}
---

## Um dono para cada valor

Rust não tem coletor de lixo. A memória é liberada de forma determinística quando o dono do valor sai de escopo. As regras são três: cada valor tem exatamente um dono; só pode haver um dono por vez; e quando o dono sai do escopo, o valor é descartado automaticamente.

```rust
fn main() {
    let s = String::from("olá");
    println!("{s}");
} // aqui s sai de escopo e o buffer é liberado
```

`String` guarda no heap o texto propriamente dito, e na pilha ficam ponteiro, tamanho e capacidade. Quem é dono é a variável `s`. Quando `main` termina, o compilador insere uma chamada que libera o heap, sem esperar por varredura de garbage collector.

Esse modelo também explica por que não há use-after-free em código seguro: se o dono foi embora, o valor não existe mais para ser usado.

## Move: transferência de posse

Atribuir uma `String` a outra variável não copia o texto; move a posse:

```rust
let s1 = String::from("olá");
let s2 = s1;

// println!("{s1}"); // erro: valor movido
println!("{s2}");     // ok
```

Se as duas variáveis apontassem para o mesmo buffer, ambas tentariam liberá-lo no fim do escopo, causando um **double free**. Para evitar isso, o compilador invalida `s1` após o move. O erro é de compilação, não de execução: o programa nem chega a rodar.

Passar uma `String` para uma função também move, a menos que você passe uma referência:

```rust
fn consumir(texto: String) {
    println!("{texto}");
}

fn main() {
    let s = String::from("dados");
    consumir(s);
    // println!("{s}"); // s foi movida
}
```

Se você realmente precisa de duas cópias independentes, use `clone()`:

```rust
let s1 = String::from("olá");
let s2 = s1.clone();
println!("{s1} {s2}"); // ambas válidas
```

`clone` pode ser caro, e é justamente por isso que Rust não o faz implicitamente. Tipos simples como `i32`, `f64`, `bool` e `char` implementam `Copy`: eles são copiados bit a bit e a origem continua válida. Structs compostas apenas por tipos `Copy` também podem ser `Copy`.

## Referências: emprestar sem perder a posse

Em vez de mover, você empresta o valor com `&`. Uma referência permite ler sem tomar a posse:

```rust
fn tamanho(texto: &String) -> usize {
    texto.len()
}

fn main() {
    let s = String::from("olá");
    let n = tamanho(&s);
    println!("{s} tem {n} bytes");
}
```

A função recebe `&String`, usa o valor e devolve o controle; `s` continua dona. O compilador verifica que a referência não vive mais do que o valor apontado — essa é a garantia que impede ponteiros pendentes.

Para tipos de texto, prefira `&str` como parâmetro: ele aceita tanto `&String` (por coerção) quanto literais. A assinatura `fn tamanho(texto: &str) -> usize` é mais flexível e é o padrão idiomático.

## Mutabilidade e as regras do borrow

Referências imutáveis podem ser compartilhadas à vontade, desde que ninguém esteja alterando o valor ao mesmo tempo. Já uma referência mutável é exclusiva:

```rust
let mut nome = String::from("Ana");

let r1 = &nome;
let r2 = &nome;
println!("{r1} {r2}"); // várias leituras: ok

let r3 = &mut nome;
r3.push_str(" Silva");
// println!("{r1}"); // erro: r1 ainda estaria ativa
```

A regra formal: em um dado momento, você pode ter **várias referências imutáveis** ou **uma única referência mutável**, nunca as duas ao mesmo tempo. Isso elimina condições de corrida em tempo de compilação: se só existe um escritor exclusivo, ninguém lê no meio de uma alteração.

O compilador usa análise de tempo de vida não lexical (NLL): um empréstimo termina no último uso, não necessariamente no fim do bloco. Por isso, este código é aceito:

```rust
let mut v = vec![1, 2, 3];
let primeiro = &v[0];
println!("{primeiro}");
v.push(4); // ok: o empréstimo anterior já terminou
```

## Lifetimes em uma visão geral

Lifetimes são anotações que dizem ao compilador por quanto tempo uma referência é válida. Na maioria dos casos, ele infere sozinho. A anotação aparece quando uma função devolve uma referência e há mais de uma origem possível:

```rust
fn maior<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

O `'a` não altera o tempo de execução: é um contrato de que a referência devolvida viverá, no máximo, tanto quanto os argumentos. O compilador continua verificando os usos; a anotação só torna a relação explícita.

Na prática, você raramente escreve lifetimes no início. Erros de borrow costumam indicar um problema real de arquitetura — guardar uma referência quando deveria guardar o valor, ou tentar alterar uma coleção enquanto a percorre. Aprender a ler essas mensagens é metade do caminho para programar em Rust com fluidez.
