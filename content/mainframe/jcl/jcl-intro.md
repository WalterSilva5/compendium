---
id: "jcl-intro"
category: "mainframe"
course: "jcl"
emoji: "🗂️"
title: "JCL: orquestrando jobs"
summary: "Como um JOB descreve programas, arquivos e saída para o z/OS, com as instruções JOB, EXEC e DD na ordem certa."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Explicar o papel do JCL entre o JES e os programas do mainframe"
  - "Identificar as instruções JOB, EXEC e DD e a função de cada uma"
  - "Montar um job simples respeitando colunas, ordem e dados em linha"
takeaways:
  - "JOB abre o job; EXEC escolhe o programa; DD define os dados do step"
  - "Cada DD pertence ao EXEC imediatamente anterior"
  - "O DD com dados em linha precisa ser o último do step e termina com /*"
sources:
  - "ibm.com/docs/jcl (referência) — material autoral"
  - "ibm.com/docs/zos (referência) — material autoral"
exercise: {"type":"quiz","question":"Qual instrução define de onde vem e para onde vai um conjunto de dados usado por um step?","hint":"Ela não escolhe o programa; descreve os dados que o programa vai ler ou gravar.","choices":["DD","EXEC","JOB"],"answer":"DD","explanation":"DD significa Data Definition. Ela declara data sets, SYSOUT, unit e parâmetros de alocação para o step anterior. EXEC escolhe o programa, e JOB identifica o job inteiro."}
---

## O que o JCL faz

JCL (Job Control Language) é a linguagem com que se pede ao z/OS para executar um trabalho em lote. Ela não processa dados: descreve ao JES (Job Entry Subsystem) qual programa rodar, quais arquivos ele deve enxergar, onde a saída deve ir e o que fazer se uma etapa falhar. O JES lê o JCL, valida, enfileira o job e o entrega a um iniciador.

Um **job** é a unidade que entra na fila. Dentro dele, cada **step** executa um programa ou procedimento. O job termina quando todos os steps terminam ou quando um deles falha de forma que impeça a continuação. O resultado de cada step é um código de retorno, que pode ser testado pelos steps seguintes.

Pense no JCL como a receita de um lote: o programa é quem cozinha, e o JCL diz quais ingredientes estarão na bancada e onde colocar o prato pronto.

## As três instruções

Quase todo JCL gira em torno de três operações:

```jcl
//OLA      JOB (ACCT),'PRIMEIRO JOB',CLASS=A,MSGCLASS=X
//STEP01   EXEC PGM=IEBGENER
//SYSPRINT DD  SYSOUT=*
//SYSUT2   DD  SYSOUT=*
//SYSIN    DD  DUMMY
//SYSUT1   DD  *
OLA, MAINFRAME
/*
```

`JOB` é a primeira instrução e identifica o job. Os operandos trazem a informação de contabilização entre parênteses, o nome do programador entre aspas, a classe de execução (`CLASS`), a classe da saída (`MSGCLASS`) e, opcionalmente, `NOTIFY` para avisar o usuário no fim.

`EXEC` inicia um step e escolhe o que rodar. `PGM=` aponta para um programa; `PROC=` executa um procedimento catalogado, que é um conjunto de steps prontos. O nome do step, como `STEP01`, aparece nos logs e nas referências de retorno.

`DD` (Data Definition) declara um data set para o step. `DSN=` indica o nome do conjunto, `DISP=` define o que fazer com ele antes e depois da execução, e `SYSOUT=*` manda a saída para o spool, na classe definida por `MSGCLASS`. `DUMMY` representa uma entrada vazia.

No exemplo, `IEBGENER` copia o conteúdo de `SYSUT1` para `SYSUT2`; como `SYSUT2` é `SYSOUT=*`, o texto aparece no relatório do job. `SYSIN` recebe `DUMMY` porque esse utilitário não precisa de instruções de controle.

## Ordem e colunas

O JCL é posicional. As duas primeiras colunas precisam conter `//`. O nome da instrução ocupa as colunas 3 a 10, a operação começa na coluna 12 e os operandos, na 16. A coluna 72 é reservada para continuação: se houver um caractere ali, a próxima linha continua os operandos, começando com `//` e espaços.

A ordem também importa:

1. `JOB` primeiro, uma única vez por job.
2. `JOBLIB`, se usada, logo depois do `JOB` e antes do primeiro `EXEC`.
3. `EXEC` para cada step.
4. `DD` depois do `EXEC` a que pertence, antes do próximo `EXEC`.

Um `DD` órfão, colocado antes de qualquer `EXEC` fora dos casos especiais como o `JOBLIB`, é erro de JCL. Da mesma forma, um `EXEC` depois de um `DD` inicia outro step, e os `DD` seguintes passam a pertencer a ele. A linha `//*` é comentário; `/*` encerra dados em linha; e `//` sozinho marca o fim do job.

O `DD` com `*` merece atenção: tudo entre ele e o `/*` é dado, não JCL. Por isso ele precisa ser o último `DD` do step. No exemplo, `SYSUT1` vem por último justamente para que as linhas seguintes sejam lidas como conteúdo.

## Do submit ao spool

Quando você submete o job, o JES lê o JCL, substitui símbolos, valida a sintaxe e coloca o job em uma fila conforme a classe. Um iniciador pega o job quando há recursos, aloca os data sets de cada step e anexa o programa. A saída dos programas e as mensagens do sistema vão para o spool, onde podem ser vistas com SDSF ou com a ferramenta equivalente do site.

O código de retorno (`RC`) indica o resultado: `0000` é sucesso, `0004` é um aviso, `0008` e `0012` indicam erros crescentes. Um `ABEND` é uma terminação anormal, muitas vezes com um código como `S0C7` (dado numérico inválido) ou `S806` (programa não encontrado). O próximo step só roda se as condições permitirem, assunto da última aula.

Antes de submeter, use `TYPRUN=SCAN` para validar a sintaxe sem executar. É mais barato do que descobrir um erro de coluna depois que o job já consumiu a fila.

## Um job mínimo é um bom começo

O exemplo do `IEBGENER` mostra o essencial: um `JOB`, um `EXEC` e os `DD` do step. A partir daí, a complexidade vem de escolher data sets, tratar retornos e encadear etapas. Quem entende a ordem e o papel de cada instrução consegue ler JCL alheio sem decorar cada parâmetro.

Vale também conhecer o `JOBLIB`: um `DD` especial que aponta para uma biblioteca de programas carregados pelo job inteiro, evitando repetir `STEPLIB` em cada step. E o `STEPLIB`, por sua vez, fica dentro de um step e acrescenta uma biblioteca só para ele. São detalhes de ambiente, mas explicam por que um programa funciona em um job e falha em outro.
