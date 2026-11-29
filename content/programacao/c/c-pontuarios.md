---
id: "c-pontuarios"
category: "programacao"
course: "c"
emoji: "🎯"
title: "Ponteiros na prática"
summary: "Endereços, desreferência, relação com arrays e os cuidados para não criar ponteiros inválidos."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Distinguir o valor guardado do endereço onde ele vive"
  - "Usar & e * para obter e acessar endereços"
  - "Passar variáveis por referência e reconhecer ponteiros pendentes"
takeaways:
  - "Um ponteiro guarda um endereço de memória, não o valor em si"
  - "Arrays decaem para ponteiro no primeiro elemento em muitas expressões"
  - "Nunca use um ponteiro depois de liberar ou perder o dono da memória"
sources:
  - "en.cppreference.com/w/c — CC BY-SA 4.0"
  - "gcc.gnu.org/onlinedocs — GFDL-1.3"
exercise: {"type":"quiz","question":"Para que serve o operador & aplicado a uma variável?","hint":"Ele é o oposto de * em termos de acesso à memória.","choices":["Obter o endereço de memória da variável","Obter uma cópia do valor da variável","Liberar a memória da variável"],"answer":"Obter o endereço de memória da variável","explanation":"& devolve o endereço onde a variável está armazenada; * faz o caminho inverso, acessando o valor naquele endereço."}
---

## Endereço e valor são coisas diferentes

Uma variável ocupa um endereço na memória e guarda um valor naquele endereço. Quando você escreve `int x = 42;`, o compilador reserva alguns bytes e associa o nome `x` a esse espaço. O valor é 42; o endereço é algo como `0x7ffd5c2a` e varia a cada execução do programa.

Um ponteiro é uma variável cujo valor é justamente um endereço. O tipo do ponteiro diz ao compilador qual é o tipo do dado apontado e, portanto, quantos bytes ler e como interpretá-los. `int *p` significa "p aponta para um int"; `char *s` significa "s aponta para um char". O asterisco pertence ao tipo, não ao nome, embora a sintaxe permita escrever de várias formas.

```c
#include <stdio.h>

int main(void) {
    int x = 42;
    int *p = &x;

    printf("valor de x: %d\n", x);
    printf("endereco de x: %p\n", (void *) &x);
    printf("valor guardado em p: %p\n", (void *) p);
    printf("valor apontado por p: %d\n", *p);
    return 0;
}
```

Note que `p` e `&x` imprimem o mesmo endereço. O `(void *)` é um cast para o formato `%p`, que espera um ponteiro genérico.

## & e *: os dois sentidos da seta

O operador `&` (endereço de) produz o endereço de um objeto. O operador `*` (desreferência) faz o caminho contrário: recebe um ponteiro e acessa o valor naquele endereço. Os dois são inversos: `*&x` é o mesmo que `x`.

```c
int x = 10;
int *p = &x;

*p = 20;          /* escreve 20 no endereço apontado */
printf("%d\n", x); /* imprime 20 */
```

Isso mostra que `*p` não é uma cópia: é o próprio `x` visto por outro caminho. Alterar `*p` altera `x`. A mesma sintaxe, em uma declaração, tem outro papel: `int *p` declara um ponteiro, enquanto `*p = 20` desreferencia. O contexto resolve a ambiguidade, mas vale treinar o olho.

Um ponteiro pode não apontar para nada. Nesse caso, atribua `NULL` explicitamente e verifique antes de desreferenciar:

```c
int *p = NULL;
if (p != NULL) {
    printf("%d\n", *p);
}
```

Desreferenciar `NULL` encerra o programa com erro de segmentação na maioria dos sistemas.

## Arrays e ponteiros

Um array é uma sequência contígua de elementos. Em muitas expressões, o nome do array **decai** para um ponteiro para o primeiro elemento. Por isso, estas três formas acessam o mesmo valor:

```c
int v[3] = {10, 20, 30};
int *p = v;        /* equivalente a &v[0] */

printf("%d\n", v[0]);
printf("%d\n", *p);
printf("%d\n", *(v + 1)); /* 20 */
```

A aritmética de ponteiros avança em unidades do tipo apontado: `v + 1` não soma um byte, soma `sizeof(int)` bytes. Isso é o que faz `*(v + i)` coincidir com `v[i]`. O padrão só garante aritmética dentro do array e um elemento após o fim; ir além disso é comportamento indefinido.

Um detalhe importante: apesar da confusão comum, array e ponteiro não são a mesma coisa. `sizeof(v)` devolve o tamanho total do array (12 bytes no exemplo), enquanto `sizeof(p)` devolve o tamanho do ponteiro (8 bytes em máquinas de 64 bits). Ao passar um array para uma função, o que chega é o ponteiro, e a informação de tamanho se perde — por isso é comum passar o tamanho junto.

## Passagem por referência

Em C, argumentos são passados por valor: a função recebe uma cópia. Para que uma função altere a variável do chamador, passamos o endereço dela e a função trabalha com um ponteiro:

```c
#include <stdio.h>

void dobro(int *n) {
    *n = *n * 2;
}

int main(void) {
    int valor = 7;
    dobro(&valor);
    printf("%d\n", valor); /* 14 */
    return 0;
}
```

Esse padrão é usado em toda a biblioteca padrão. `scanf("%d", &idade)` funciona exatamente assim: você entrega o endereço para que a função escreva o valor lido. Funções que precisam devolver mais de um resultado também costumam receber ponteiros de saída.

## Ponteiros pendentes e memória dinâmica

Memória alocada com `malloc` vive até `free`. Depois de liberar, o ponteiro continua guardando o endereço antigo, mas o bloco não pertence mais a você: esse é o **dangling pointer** (ponteiro pendente). Usá-lo é comportamento indefinido — pode funcionar por acaso, corromper dados ou derrubar o programa.

```c
int *v = malloc(3 * sizeof *v);
if (v == NULL) {
    return 1; /* falha de alocação */
}
v[0] = 10;
free(v);
v = NULL; /* evita uso acidental depois do free */
```

Outro caso clássico é retornar o endereço de uma variável local. A variável morre quando a função retorna, então o ponteiro fica apontando para uma área que deixou de ser válida. A solução é alocar no heap, devolver uma cópia ou receber um buffer do chamador. Ferramentas como Valgrind e os sanitizers do gcc (`-fsanitize=address`) ajudam a encontrar esses erros antes que cheguem à produção.
