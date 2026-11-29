---
id: "cobol-arquivos"
category: "mainframe"
course: "cobol"
emoji: "📁"
title: "Arquivos e lógica em COBOL"
summary: "Declarar arquivos com SELECT e FD, ler e gravar registros e organizar o fluxo em parágrafos com PERFORM."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Declarar um arquivo sequencial com SELECT, FILE STATUS e FD"
  - "Ler registros até o fim com READ e tratar o status de erro"
  - "Estruturar o programa em parágrafos executados por PERFORM"
takeaways:
  - "O FD descreve o registro; o SELECT liga o nome lógico ao arquivo físico"
  - "OPEN OUTPUT trunca; OPEN EXTEND acrescenta; OPEN INPUT apenas lê"
  - "Parágrafos não têm fim implícito: use GOBACK para não cair no próximo"
sources:
  - "ibm.com/docs/cobol (referência) — material autoral"
  - "gnucobol.sourceforge.io — GFDL-1.3"
exercise: {"type":"quiz","question":"O que OPEN OUTPUT faz com um arquivo sequencial que já existe?","hint":"Pense no que acontece com o conteúdo anterior antes da primeira gravação.","choices":["Cria o arquivo ou apaga o conteúdo existente","Abre para leitura compartilhada","Acrescenta registros no fim do arquivo"],"answer":"Cria o arquivo ou apaga o conteúdo existente","explanation":"OPEN OUTPUT posiciona o arquivo para escrita desde o início e descarta o conteúdo anterior. Para acrescentar sem apagar, use OPEN EXTEND; para ler, OPEN INPUT."}
---

## Ligando o programa ao arquivo

Em COBOL, o arquivo é declarado em dois lugares. A `ENVIRONMENT DIVISION` faz a ligação lógica com o armazenamento; a `DATA DIVISION` descreve o formato do registro. Essa separação permite trocar o arquivo físico sem reescrever a lógica.

```cobol
       ENVIRONMENT DIVISION.
       INPUT-OUTPUT SECTION.
       FILE-CONTROL.
           SELECT ARQ-CLIENTES ASSIGN TO "clientes.dat"
               ORGANIZATION IS LINE SEQUENTIAL
               FILE STATUS IS WS-STATUS.

       DATA DIVISION.
       FILE SECTION.
       FD  ARQ-CLIENTES.
       01  REG-CLIENTE.
           05 CLI-ID    PIC 9(05).
           05 CLI-NOME  PIC X(30).
           05 CLI-SALDO PIC 9(07)V99.
```

O `SELECT` dá um nome lógico ao arquivo e o associa a um destino. No mainframe, o `ASSIGN TO` costuma apontar para um nome de DD do JCL, como `ASSIGN TO CLIENTES`; no GnuCOBOL, um caminho entre aspas também funciona. `ORGANIZATION IS LINE SEQUENTIAL` indica registros separados por quebra de linha, o que produz um arquivo de texto legível.

O `FD` (File Description) descreve o registro. Os subcampos precisam corresponder ao que está gravado: se o arquivo tem 44 caracteres por linha, o `01` deve somar 44 posições. `FILE STATUS IS WS-STATUS` guarda o resultado de cada operação em um campo de dois caracteres, que deve ser declarado na `WORKING-STORAGE SECTION`:

```cobol
       WORKING-STORAGE SECTION.
       01  WS-STATUS    PIC XX.
       01  FIM-ARQUIVO  PIC X VALUE "N".
           88 SEM-REGISTROS VALUE "S".
       01  I            PIC 9(02) VALUE 0.
```

O nível `88` é um nome de condição: `SEM-REGISTROS` é verdadeiro quando `FIM-ARQUIVO` vale `"S"`. Isso deixa o código mais legível do que comparar letras soltas.

## Abrindo, lendo e fechando

```cobol
       PROCEDURE DIVISION.
       PRINCIPAL.
           PERFORM ABRIR
           PERFORM LER-TODOS
           PERFORM FECHAR
           GOBACK.

       ABRIR.
           OPEN INPUT ARQ-CLIENTES
           IF WS-STATUS NOT = "00"
               DISPLAY "ERRO AO ABRIR: " WS-STATUS
               STOP RUN
           END-IF.

       LER-TODOS.
           PERFORM UNTIL SEM-REGISTROS
               READ ARQ-CLIENTES
                   AT END
                       SET SEM-REGISTROS TO TRUE
                   NOT AT END
                       DISPLAY CLI-ID " " CLI-NOME
               END-READ
           END-PERFORM.

       FECHAR.
           CLOSE ARQ-CLIENTES.
```

`OPEN INPUT` prepara o arquivo para leitura e coloca o ponteiro no primeiro registro. `READ` avança um registro; quando não há mais, o controle vai para `AT END`, onde o nível 88 é ligado. Sem essa condição, o laço tentaria ler para sempre.

`WS-STATUS` vale `"00"` em sucesso, `"10"` no fim do arquivo e `"35"` quando o arquivo não existe, entre outros códigos. Verificar o status depois de cada operação é o equivalente COBOL a tratar exceções: sem isso, um arquivo ausente pode passar despercebido e produzir um relatório vazio.

`CLOSE` libera o arquivo. Se o programa terminar sem fechar, o sistema pode até concluir a operação, mas o buffer pode não ser descarregado. Feche explicitamente, inclusive nos caminhos de erro.

## Gravando registros

Para criar um arquivo do zero, use `OPEN OUTPUT`. Para acrescentar sem destruir o conteúdo, use `OPEN EXTEND`:

```cobol
           OPEN EXTEND ARQ-CLIENTES
           MOVE 6 TO CLI-ID
           MOVE "NOVO CLIENTE" TO CLI-NOME
           MOVE 0 TO CLI-SALDO
           WRITE REG-CLIENTE
           CLOSE ARQ-CLIENTES
```

`MOVE` copia valores para os campos. `WRITE` grava o registro inteiro, no formato definido pelo `FD`. Se o arquivo estiver aberto como `OUTPUT`, a primeira gravação começa no início e o conteúdo anterior é perdido; se estiver como `EXTEND`, os registros vão para o fim.

Para atualizar registros existentes, abra com `OPEN I-O`, leia o registro, altere os campos e use `REWRITE`. Para remover, use `DELETE`. Essas operações exigem organização indexada ou relativa, em que cada registro tem uma chave; arquivos puramente sequenciais não permitem voltar e reescrever um registro no lugar sem reescrever o arquivo.

## Parágrafos e PERFORM

O `PROCEDURE DIVISION` é uma sequência de parágrafos. `PERFORM` executa um parágrafo e retorna ao ponto seguinte:

```cobol
       PROCESSAR.
           PERFORM 3 TIMES
               DISPLAY "PROCESSANDO"
           END-PERFORM.

           PERFORM VARYING I FROM 1 BY 1 UNTIL I > 3
               DISPLAY "ITEM " I
           END-PERFORM.
```

`PERFORM PARAGRAFO` também aceita `THRU` para executar uma faixa, mas essa forma dificulta a leitura e é fácil de estender sem querer. Prefira parágrafos com uma responsabilidade e um único ponto de entrada.

A armadilha é a queda: um parágrafo não termina automaticamente. Se `PRINCIPAL` não tiver `GOBACK` ou `STOP RUN`, a execução continua no parágrafo seguinte, mesmo que ele nunca tenha sido chamado por `PERFORM`. Por isso o fluxo principal costuma terminar com `GOBACK`, deixando os demais parágrafos apenas para serem executados sob demanda.

## O padrão de um job em lote

A maioria dos programas COBOL segue o mesmo ciclo: abrir arquivos, ler até o fim, processar cada registro, gravar resultados, fechar tudo. Acumuladores e quebras de controle entram no meio, mas a espinha dorsal é essa.

Ao escrever, pense no que acontece quando o arquivo está vazio, quando falta um registro ou quando o status indica erro. Um programa em lote roda sem ninguém olhando: a diferença entre um relatório correto e um arquivo truncado costuma estar no tratamento desses casos, não na fórmula de cálculo.
