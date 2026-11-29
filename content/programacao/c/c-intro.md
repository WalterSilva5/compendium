---
id: "c-intro"
category: "programacao"
course: "c"
emoji: "⚙️"
title: "Introdução ao C"
summary: "O que é C, como o gcc transforma texto em executável e o seu primeiro programa."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Situar o C entre as linguagens de alto e baixo nível"
  - "Compilar e executar um programa com gcc"
  - "Reconhecer as partes de um programa C: include, main e printf"
takeaways:
  - "C é compilada: o código-fonte vira um executável antes de rodar"
  - "gcc -Wall -Wextra mostra avisos que evitam bugs reais"
  - "main é o ponto de entrada e return 0 sinaliza sucesso"
sources:
  - "gcc.gnu.org/onlinedocs — GFDL-1.3"
  - "en.cppreference.com/w/c — CC BY-SA 4.0"
exercise: {"type":"quiz","question":"Qual comando compila ola.c gerando o executável ola com avisos habilitados?","hint":"O nome de saída é definido com a opção -o.","choices":["gcc -Wall -Wextra ola.c -o ola","gcc ola","run ola.c"],"answer":"gcc -Wall -Wextra ola.c -o ola","explanation":"-Wall e -Wextra ligam avisos úteis, e -o ola define o nome do executável gerado."}
---

## Por que C ainda importa

C nasceu no início dos anos 1970, nos laboratórios Bell, criada por Dennis Ritchie para reescrever o sistema Unix. Pouco depois foi padronizada pela ISO (norma ISO/IEC 9899) e continua sendo uma das linguagens mais usadas do mundo. Núcleos de sistemas operacionais, firmware de microcontroladores, bancos de dados como o SQLite e interpretadores como o do Python carregam bastante código C no seu interior.

A fama de linguagem difícil vem de duas características: não existe coletor de lixo, então a memória precisa ser gerenciada pelo programador, e o compilador confia no que você escreve. Isso dá controle e desempenho previsíveis, mas também significa que erros de memória podem passar despercebidos. Aprender C é, em grande parte, aprender a enxergar o que a máquina faz por baixo das abstrações.

## Do texto ao executável

Diferente de linguagens interpretadas, C passa por uma compilação antes de executar. O caminho tem quatro etapas: o **pré-processador** resolve diretivas como `#include`; o **compilador** traduz o código para instruções do processador; o **assembler** gera o arquivo objeto; e o **linker** junta esse objeto às bibliotecas usadas, produzindo o executável. O `gcc` executa todas essas etapas em um único comando.

```bash
gcc -Wall -Wextra -std=c17 ola.c -o ola
./ola
```

A opção `-o` escolhe o nome do arquivo de saída. `-Wall` e `-Wextra` habilitam avisos que o compilador omite por padrão; adotar esses avisos desde o primeiro dia evita muitos problemas. `-std=c17` fixa a versão do padrão, o que deixa o comportamento previsível entre máquinas.

## O primeiro programa

Crie um arquivo `ola.c` com o conteúdo abaixo:

```c
#include <stdio.h>

int main(void) {
    printf("Olá, mundo!\n");
    return 0;
}
```

Cada linha tem uma função. `#include <stdio.h>` inclui as declarações das funções de entrada e saída, entre elas `printf`. `int main(void)` define a função principal: `int` é o tipo do retorno e `void` indica que ela não recebe parâmetros. As chaves delimitam o corpo, e cada instrução termina em ponto e vírgula.

`printf` recebe um texto de formato e valores opcionais. O `\n` no final representa uma quebra de linha; sem ele, o cursor do terminal fica na mesma linha e o próximo texto se emenda. `return 0` devolve zero ao sistema operacional, uma convenção que significa "terminou sem erro". Programas que falham costumam retornar valores diferentes de zero.

## main, stdio e o contrato com o sistema

O sistema operacional não chama funções do seu programa por conta própria: ele executa o arquivo e espera que exista um ponto de entrada chamado `main`. Por isso, todo programa C executável precisa de exatamente uma função `main`. A assinatura mais comum é `int main(void)` ou `int main(int argc, char *argv[])`, sendo a segunda usada quando o programa recebe argumentos da linha de comando.

`stdio` significa *standard input/output* e reúne funções para ler e escrever dados: `printf` escreve na saída padrão, `scanf` lê da entrada, `fgets` lê uma linha inteira. Essas funções trabalham com **streams**, que são abstrações de fluxos de bytes. Entender esse contrato ajuda a interpretar mensagens de erro: se você chamar `printf` sem incluir `stdio.h`, o compilador moderno reclama de declaração implícita.

## Erros comuns de quem está começando

O primeiro tropeço costuma ser esquecer o ponto e vírgula no fim de uma instrução. O segundo é usar `=` quando queria comparar com `==`; dentro de um `if`, isso atribui um valor em vez de testar. O terceiro é compilar sem avisos e ignorar o que o compilador diz — muitas vezes ele já aponta o arquivo e a linha exatos.

Também vale saber que o programa é executado de cima para baixo, mas as funções precisam estar declaradas antes do uso. Se você criar uma função auxiliar depois da `main`, o compilador não saberá que ela existe. Uma solução é declarar o protótipo antes ou mover a função para cima. Com o tempo, esses detalhes viram reflexo, e a compilação deixa de ser um obstáculo para se tornar uma ferramenta de verificação.
