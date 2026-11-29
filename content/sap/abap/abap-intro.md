---
id: "abap-intro"
category: "sap"
course: "abap"
emoji: "🧾"
title: "ABAP: a linguagem do SAP"
summary: "Os fundamentos do ABAP: onde o código roda, tipos de dados, WRITE e estruturas."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Explicar onde o ABAP é executado e o papel do dicionário de dados"
  - "Declarar variáveis com tipos elementares e escrever saídas com WRITE"
  - "Criar e usar uma estrutura com TYPES e DATA"
takeaways:
  - "ABAP roda no servidor de aplicação SAP, não no banco nem no navegador"
  - "O ponto final encerra a instrução; a indentação é convenção"
  - "Estruturas agrupam campos e são a base das internal tables"
sources:
  - "help.sap.com (referência) — material autoral"
  - "ABAP Keyword Documentation, help.sap.com/abapdocu (referência) — material autoral"
exercise: {"type":"quiz","question":"No ABAP, o que encerra uma instrução?","hint":"Não é o separador usado entre operandos de um WRITE encadeado.","choices":["Ponto e vírgula","Ponto final","Dois-pontos"],"answer":"Ponto final","explanation":"O ponto final encerra a instrução. Os dois-pontos encadeiam comandos e a vírgula separa operandos dentro de uma mesma instrução."}
---

## Onde o ABAP roda

ABAP (Advanced Business Application Programming) é a linguagem de programação do ambiente SAP. Ela nasceu para construir relatórios e transações sobre dados empresariais e hoje roda no servidor de aplicação do SAP NetWeaver, inclusive em sistemas S/4HANA. Diferente de uma linguagem que você instala no notebook, o ABAP normalmente é escrito e executado dentro de um sistema SAP, com transporte de objetos entre ambientes (desenvolvimento, teste, produção).

O código não acessa o banco diretamente. O ABAP roda na camada de aplicação e usa instruções de banco (Open SQL) que o sistema traduz para o banco por trás. Isso explica por que muitos programas são chamados de "relatórios": o fluxo clássico lê tabelas, processa em memória e escreve uma saída.

## A anatomia de um programa

Todo programa começa com uma declaração de tipo. Um relatório simples:

```abap
REPORT z_ola_mundo.

WRITE: / 'Olá, mundo'.
```

`REPORT` define um programa executável. O nome começa com `Z` ou `Y` porque esses prefixos são reservados ao cliente; objetos standard da SAP usam outros namespaces. O ponto final encerra a instrução, e a barra em `WRITE: /` indica "pule uma linha antes de escrever".

Comentários usam `*` no início da linha (linha inteira) ou `"` depois do código:

```abap
* Este é um comentário de linha inteira
DATA lv_total TYPE i. " comentário no fim da linha
```

A indentação não é obrigatória, mas ajuda muito. O editor da SAP (SAP GUI ou Eclipse com ADT) formata e destaca a sintaxe.

## Tipos de dados

ABAP é tipado estaticamente: toda variável tem um tipo definido em tempo de compilação. Os tipos elementares mais comuns:

- `i`: inteiro.
- `p`: decimal empacotado, usado para valores com casas decimais (evita erro de ponto flutuante em dinheiro).
- `f`: ponto flutuante.
- `c`: texto de tamanho fixo.
- `string`: texto de tamanho variável.
- `d`: data no formato `AAAAMMDD`.
- `t`: hora no formato `HHMMSS`.

```abap
DATA lv_quantidade TYPE i VALUE 3.
DATA lv_preco      TYPE p DECIMALS 2 VALUE '19.90'.
DATA lv_total      TYPE p DECIMALS 2.

lv_total = lv_quantidade * lv_preco.
WRITE: / 'Total:', lv_total.
```

Em versões modernas (7.40 ou superiores), a declaração inline cria a variável no ponto de uso: `DATA(lv_total) = lv_quantidade * lv_preco.` O tipo é inferido pela expressão. Use com moderação: em programas grandes, tipos declarados no topo facilitam a leitura.

## WRITE: a saída clássica

`WRITE` escreve na "lista" (list output), a saída de texto do SAP GUI. É a forma mais direta de ver resultados e continua útil para depuração e relatórios simples.

```abap
WRITE: / 'Cliente:', lv_nome.
WRITE: / 'Total...', lv_total.
```

Você pode encadear vários `WRITE` com dois-pontos e separar os operandos por vírgula. Cada `/` inicia uma nova linha. Há opções de formatação, como alinhamento e cor, mas o uso moderno costuma preferir ALV ou saída em tela quando o volume cresce.

Para ler do usuário, `PARAMETERS` cria um campo na tela de seleção:

```abap
PARAMETERS p_nome TYPE string.
WRITE: / 'Bem-vindo,', p_nome.
```

## Estruturas

Uma estrutura agrupa campos relacionados, como uma linha de tabela. Declare com `TYPES` e use com `DATA`:

```abap
TYPES: BEGIN OF ty_cliente,
         id    TYPE i,
         nome  TYPE string,
         ativo TYPE c LENGTH 1,
       END OF ty_cliente.

DATA ls_cliente TYPE ty_cliente.

ls_cliente-id = 10.
ls_cliente-nome = 'Ana Souza'.
ls_cliente-ativo = 'X'.

WRITE: / ls_cliente-nome, ls_cliente-ativo.
```

O acesso usa hífen: `ls_cliente-nome`. O prefixo `ls_` é convenção para "local structure", assim como `lt_` indica "local table" e `lv_` "local variable". Não é regra da linguagem, mas é o padrão que qualquer desenvolvedor ABAP reconhece.

Estruturas são a base das internal tables, o assunto do próximo passo: uma tabela interna é, essencialmente, uma coleção de linhas com a mesma estrutura.
