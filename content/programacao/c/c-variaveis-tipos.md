---
id: "c-variaveis-tipos"
category: "programacao"
course: "c"
emoji: "🔢"
title: "Variáveis, tipos e printf"
summary: "Os tipos básicos do C, como declará-los, formatá-los na saída e lidar com o buffer de entrada."
level: "iniciante"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Declarar e inicializar variáveis dos tipos básicos"
  - "Imprimir valores com os especificadores corretos de printf"
  - "Evitar erros de divisão inteira e de buffer de entrada"
takeaways:
  - "O tipo define o tamanho e a interpretação dos bits da variável"
  - "Cada tipo tem um especificador próprio em printf"
  - "scanf deixa o Enter no buffer; fgets costuma ser mais seguro"
sources:
  - "en.cppreference.com/w/c — CC BY-SA 4.0"
  - "gcc.gnu.org/onlinedocs — GFDL-1.3"
exercise: {"type":"quiz","question":"Qual especificador imprime um double com duas casas decimais?","hint":"A letra f indica ponto flutuante; o número entre o ponto e a letra é a precisão.","choices":["%.2f","%d","%c"],"answer":"%.2f","explanation":"Em printf, %.2f formata um valor de ponto flutuante com duas casas decimais."}
---

## Tipos básicos e o que eles guardam

Toda variável em C tem um tipo, e o tipo determina quantos bytes serão reservados e como os bits serão interpretados. Os quatro tipos fundamentais são `int` (números inteiros), `float` (ponto flutuante de precisão simples), `double` (ponto flutuante de precisão dupla) e `char` (um caractere). Na maioria das plataformas atuais, `int` ocupa 4 bytes, `float` 4, `double` 8 e `char` 1, mas o padrão não garante esses tamanhos — ele garante apenas relações mínimas entre eles.

Para consultar o tamanho real na sua máquina, use o operador `sizeof`:

```c
#include <stdio.h>

int main(void) {
    printf("int: %zu bytes\n", sizeof(int));
    printf("double: %zu bytes\n", sizeof(double));
    printf("char: %zu bytes\n", sizeof(char));
    return 0;
}
```

O formato `%zu` é o correto para `sizeof`, que produz um valor do tipo `size_t`. Usar `%d` ali é um erro comum que gera comportamento indefinido, porque os tipos têm tamanhos diferentes. A biblioteca `<limits.h>` complementa essa informação com os valores mínimo e máximo de cada tipo inteiro.

## Declaração, inicialização e escopo

Uma variável pode ser declarada e inicializada na mesma linha, e o C99 permite declarar no meio do bloco, não apenas no início:

```c
int idade = 30;
double altura = 1.75;
char inicial = 'W';
int contador;        /* sem inicialização: valor indefinido */
```

Atenção à última linha: variáveis locais não inicializadas contêm lixo da memória, não zero. Ler esse valor é comportamento indefinido. Declare com um valor sempre que possível. Variáveis globais, por outro lado, são zeradas automaticamente pelo sistema na inicialização do programa.

O escopo define onde o nome existe. Uma variável declarada dentro de um bloco `{ }` só pode ser usada ali dentro; ao sair do bloco, ela deixa de existir. Se houver nomes iguais em escopos aninhados, o mais interno esconde o mais externo, o que costuma confundir mais do que ajudar.

## printf e os especificadores de formato

`printf` não sabe o tipo dos argumentos que recebe: ele confia no formato que você escreveu. Por isso, cada tipo tem seu especificador. `%d` para `int`, `%f` para `float` e `double`, `%c` para `char`, `%s` para strings, `%zu` para `size_t` e `%p` para ponteiros.

```c
#include <stdio.h>

int main(void) {
    int idade = 30;
    double altura = 1.75;
    char inicial = 'W';

    printf("Idade: %d anos\n", idade);
    printf("Altura: %.2f m\n", altura);
    printf("Inicial: %c\n", inicial);
    return 0;
}
```

Entre `%` e a letra do formato cabem modificadores. `%.2f` limita a duas casas decimais; `%8d` reserva oito colunas alinhadas à direita; `%-8d` alinha à esquerda. Esses ajustes são úteis para montar tabelas simples no terminal. Já `printf("%d", altura)` compila com aviso, mas imprime lixo, porque `double` e `int` têm representações diferentes.

## Operadores, divisão inteira e conversões

Os operadores aritméticos são `+`, `-`, `*`, `/` e `%` (resto). A armadilha clássica é a divisão entre inteiros: `7 / 2` vale `3`, não `3.5`, porque o resultado é truncado. Para obter a parte fracionária, pelo menos um dos operandos precisa ser de ponto flutuante:

```c
int a = 7, b = 2;
double metade = a / 2.0;      /* 3.5 */
double media = (double) a / b; /* cast explícito: 3.5 */
```

O `%` só funciona com inteiros e, com números negativos, o sinal do resultado segue o dividendo. Operadores relacionais (`==`, `!=`, `<`, `>`, `<=`, `>=`) devolvem `1` para verdadeiro e `0` para falso. Os lógicos `&&`, `||` e `!` combinam condições, e o C usa curto-circuito: em `a != 0 && b / a > 2`, a segunda parte nem é avaliada se `a` for zero.

Conversões acontecem automaticamente em expressões mistas, promovendo o tipo menor para o maior. Ainda assim, conversões explícitas com `(tipo)` documentam a intenção e evitam surpresas.

## O buffer de entrada

`scanf` lê conforme o formato, mas deixa no buffer tudo o que não consumiu — inclusive o `\n` do Enter. Se você ler um número e depois uma linha com `fgets`, a linha virá vazia. Uma leitura com `scanf` também pode falhar silenciosamente se o texto digitado não casar com o formato.

```c
int idade;
printf("Idade: ");
if (scanf("%d", &idade) != 1) {
    printf("Entrada inválida\n");
}
```

O `&` antes de `idade` é obrigatório: `scanf` precisa do endereço para escrever o valor. Para textos, prefira `fgets(buffer, tamanho, stdin)`, que limita a quantidade lida e inclui o Enter. Evite `fflush(stdin)` para limpar o buffer: isso não é portátil e é comportamento indefinido em vários compiladores.
