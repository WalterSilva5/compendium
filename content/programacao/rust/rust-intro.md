---
id: "rust-intro"
category: "programacao"
course: "rust"
emoji: "🦀"
title: "Introdução ao Rust"
summary: "Cargo, o primeiro projeto, imutabilidade por padrão, match e tratamento de erros com Result."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Criar e executar um projeto com Cargo"
  - "Entender variáveis imutáveis, mutáveis e shadowing"
  - "Usar match e Result para tratar valores e falhas"
takeaways:
  - "Cargo compila, testa e gerencia dependências do projeto"
  - "let cria variáveis imutáveis; mut libera a alteração"
  - "Result torna falhas explícitas no tipo de retorno"
sources:
  - "doc.rust-lang.org/book — MIT/Apache-2.0"
  - "doc.rust-lang.org/std — MIT/Apache-2.0"
exercise: {"type":"quiz","question":"O que acontece ao compilar `let x = 5; x = 6;` em Rust?","hint":"A palavra-chave mut não aparece na declaração.","choices":["O código não compila, pois x é imutável","Compila e x passa a valer 6","Compila, mas x continua valendo 5"],"answer":"O código não compila, pois x é imutável","explanation":"Variáveis declaradas com let são imutáveis por padrão; seria preciso escrever let mut x = 5."}
---

## Por que Rust chama atenção

Rust nasceu na Mozilla e ganhou espaço em sistemas onde desempenho e segurança de memória importam: navegadores, ferramentas de linha de comando, serviços de rede e até partes do kernel Linux. A proposta central é oferecer controle de memória sem coletor de lixo, usando o compilador para provar que referências são válidas.

Essa garantia tem um preço: o compilador é rigoroso e recusa programas que outras linguagens aceitariam. No começo, isso parece um obstáculo. Depois, vira uma rede de proteção — muitos bugs que apareceriam em produção são encontrados antes do binário existir.

## Cargo: o primeiro projeto

O jeito mais comum de instalar Rust é pelo `rustup`, que baixa a toolchain e mantém as versões. Confirme com:

```bash
rustc --version
cargo --version
```

Cargo é o gerenciador de projetos e dependências. Para criar um executável:

```bash
cargo new ola
cd ola
cargo run
```

A estrutura criada tem `Cargo.toml` (metadados e dependências) e `src/main.rs` (o código). `cargo run` compila e executa; `cargo build` apenas compila; `cargo build --release` otimiza para produção; `cargo test` roda os testes; `cargo check` verifica sem gerar binário e é mais rápido no ciclo de desenvolvimento. `cargo fmt` e `cargo clippy` cuidam de formatação e de avisos de estilo.

## O primeiro programa e as variáveis

O arquivo inicial é enxuto:

```rust
fn main() {
    println!("Olá, mundo!");
}
```

`fn` declara funções, `main` é o ponto de entrada e `println!` é uma macro — o `!` diferencia macros de funções comuns. A macro aceita formatação parecida com a de `printf`, incluindo `{}` para valores e `{:?}` para depuração.

Variáveis são declaradas com `let`. Por padrão, são **imutáveis**:

```rust
fn main() {
    let nome = "Ana";
    let mut contador = 0;

    contador += 1;
    println!("{nome} tem {contador} ponto");
}
```

`mut` permite alterar o valor, mas o tipo continua fixo. Rust infere tipos a partir do uso; quando precisa ser explícito, a anotação vem depois do nome: `let idade: u32 = 34;`. Os tipos numéricos incluem `i32`, `i64`, `u8`, `f64`, e o compilador não converte entre eles implicitamente — `i32` e `i64` exigem `as` ou `From`.

Rust também tem **shadowing**: declarar outra variável com o mesmo nome no mesmo escopo. Isso não é mutação; é uma nova variável que pode até mudar de tipo:

```rust
let espacos = "   ";
let espacos = espacos.len(); // agora é usize
```

Para texto, há duas noções importantes: `&str` é uma fatia de string emprestada, geralmente imutável, e `String` é um texto alocado no heap que pode crescer. `String::from("oi")` cria uma `String`. A diferença fica clara no capítulo sobre ownership.

## match: decisões exaustivas

`match` compara um valor com padrões. Diferente de um `switch` tradicional, ele exige que todos os casos possíveis sejam cobertos:

```rust
let codigo = 404;

match codigo {
    200 => println!("OK"),
    301 | 302 => println!("Redirecionamento"),
    404 => println!("Não encontrado"),
    n if n >= 500 => println!("Erro do servidor: {n}"),
    _ => println!("Outro código: {codigo}"),
}
```

Cada braço tem um padrão e uma expressão separados por `=>`. O `_` é o curinga. Guardas com `if` refinam o padrão, e padrões podem desestruturar tuplas, structs e enums. Como `match` é uma expressão, ele pode produzir um valor:

```rust
let categoria = match codigo {
    200..=299 => "sucesso",
    400..=499 => "erro do cliente",
    _ => "outro",
};
```

Enumerações são o par natural do `match`. `Option<T>` representa um valor que pode existir (`Some(valor)`) ou não (`None`), substituindo `null`. `Result<T, E>` representa sucesso (`Ok`) ou falha (`Err`).

## Result e falhas explícitas

Em Rust, funções que podem falhar devolvem `Result<T, E>`, e você precisa lidar com isso de alguma forma:

```rust
use std::fs;

fn main() {
    match fs::read_to_string("nota.txt") {
        Ok(texto) => println!("{texto}"),
        Err(erro) => eprintln!("Falha ao ler: {erro}"),
    }
}
```

O compilador não deixa você ignorar o `Err` sem querer. O operador `?` propaga o erro para quem chamou, desde que a função atual também devolva um `Result`:

```rust
fn ler_nota() -> Result<String, std::io::Error> {
    let texto = std::fs::read_to_string("nota.txt")?;
    Ok(texto)
}
```

`unwrap()` e `expect()` extraem o valor do `Ok` e entram em pânico no `Err`. São aceitáveis em protótipos e testes, mas em código de produção prefira tratar ou propagar o erro. Com `match`, `Option` e `Result`, boa parte do fluxo de um programa Rust se organiza em torno de valores que representam estados possíveis, sem exceções escondidas.
