---
id: "jcl-job"
category: "mainframe"
course: "jcl"
emoji: "📋"
title: "Um JOB completo"
summary: "Encadear steps, declarar data sets de entrada e saída, controlar a execução por retorno e ler os logs do spool."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Montar um job de dois steps com data set de saída e impressão no spool"
  - "Escolher DISP, SPACE e DCB adequados para entrada e saída"
  - "Usar COND e IF para decidir se um step roda e localizar falhas nos logs"
takeaways:
  - "DISP controla status normal, anormal e final de um data set"
  - "COND testa retornos anteriores; IF/THEN/ELSE deixa a regra explícita"
  - "JESYSMSG e JESJCL são os primeiros lugares para investigar um job"
sources:
  - "ibm.com/docs/jcl (referência) — material autoral"
  - "ibm.com/docs/zos (referência) — material autoral"
exercise: {"type":"quiz","question":"O que significa DISP=(NEW,CATLG,DELETE) em um data set de saída?","hint":"A tupla descreve o estado inicial, o estado após sucesso e o estado após falha.","choices":["Cria o data set, catalogá-lo se o step terminar bem e apagá-lo se falhar","Lê um data set existente e o apaga no fim do job","Acrescenta registros ao fim de um data set já catalogado"],"answer":"Cria o data set, catalogá-lo se o step terminar bem e apagá-lo se falhar","explanation":"NEW cria; CATLG mantém no catálogo após conclusão normal; DELETE remove o data set se o step terminar de forma anormal. Para acrescentar, seria DISP=MOD."}
---

## Um job de duas etapas

Um job real raramente tem um step só. O exemplo abaixo executa um programa de relatório e, se ele terminar bem, imprime o resultado com um utilitário:

```jcl
//RELAT    JOB (ACCT123),'RELATORIO VENDAS',CLASS=A,MSGCLASS=X,
//             NOTIFY=&SYSUID
//STEP01   EXEC PGM=RELAT01
//ENTRADA  DD  DSN=USER.VENDAS,DISP=SHR
//SAIDA    DD  DSN=USER.VENDAS.REL,
//             DISP=(NEW,CATLG,DELETE),
//             SPACE=(CYL,(1,1)),
//             DCB=(RECFM=FB,LRECL=132)
//SYSPRINT DD  SYSOUT=*
//STEP02   EXEC PGM=IEBGENER,COND=(0,NE)
//SYSUT1   DD  DSN=USER.VENDAS.REL,DISP=SHR
//SYSUT2   DD  SYSOUT=*
//SYSIN    DD  DUMMY
```

`STEP01` lê `USER.VENDAS` e grava `USER.VENDAS.REL`. `STEP02` copia esse relatório para o spool. `NOTIFY=&SYSUID` faz o JES avisar o usuário quando o job terminar; `&SYSUID` é um símbolo resolvido para o identificador de quem submeteu.

O exemplo usa `COND=(0,NE)` no segundo step: o step é ignorado se algum step anterior terminar com código diferente de zero. Se `STEP01` retornar `0000`, a impressão acontece; se retornar `0004` ou mais, o job pula a impressão e termina. A regra é conservadora e fácil de ler.

## Data sets de entrada e saída

O `DD` é onde o job ganha forma concreta. Para leitura, `DISP=SHR` compartilha o data set com outros jobs sem permitir alteração. Para um arquivo que deve ser apagado depois, `DISP=(OLD,DELETE)`. Para criar um novo e mantê-lo, `DISP=(NEW,CATLG,DELETE)`.

A tupla do `DISP` tem três posições: status inicial, status na conclusão normal e status na conclusão anormal. `NEW` cria, `OLD` usa um existente, `MOD` acrescenta ao fim e `SHR` compartilha. Na segunda posição, `CATLG` registra o data set no catálogo; `KEEP` mantém sem catalogar; `PASS` passa o data set para um step seguinte; `DELETE` remove. A terceira posição só importa quando o step falha.

`SPACE` reserva espaço. `(CYL,(1,1))` pede um cilindro inicial e um de extensão; `(TRK,(10,5))` faz o mesmo em trilhas. Sem espaço suficiente, o step falha com abend de espaço, e o log mostra a alocação que não coube.

`DCB` descreve o formato do registro: `RECFM=FB` indica registros de tamanho fixo e bloqueados, `LRECL=132` define 132 bytes por registro. Um `DCB` incompatível com o programa produz registros truncados ou erros de comprimento, mesmo que o data set exista.

Para referenciar um data set criado em um step anterior, use a forma `DSN=*.STEP01.SAIDA` ou o nome catalogado, como no exemplo. A referência por step funciona bem quando o data set é passado com `DISP=PASS`, mas esse data set é temporário e desaparece no fim do job.

Data sets podem ser concatenados: você acrescenta um `DD` com o nome em branco e outro `DSN`, e o programa lê os arquivos em sequência. Também é possível usar `DUMMY` para uma entrada vazia e `SYSOUT=*` para a saída do job.

## Condicionais: COND e IF

O `COND` é a forma clássica de controle. Ele é avaliado antes do step e testa o código de retorno dos steps anteriores:

```jcl
//STEP02   EXEC PGM=IEBGENER,COND=(4,LT)
```

Isso pula o step quando o retorno de um step anterior é menor que 4. Com um único step anterior, ele roda apenas se o retorno for 4 ou mais, o que serve para um step de tratamento de erro logo depois do principal. Já `COND=(0,NE)` pula quando o retorno é diferente de 0, ou seja, roda só em caso de sucesso. `COND=ONLY` executa o step apenas se um step anterior tiver terminado anormalmente, o que serve para rotinas de limpeza; `COND=EVEN` executa mesmo após um abend.

O `IF/THEN/ELSE/ENDIF` é mais legível quando a regra tem mais de uma condição:

```jcl
//IF (STEP01.RC = 0) THEN
//STEP02   EXEC PGM=IEBGENER
//SYSUT1   DD  DSN=USER.VENDAS.REL,DISP=SHR
//SYSUT2   DD  SYSOUT=*
//SYSIN    DD  DUMMY
//ELSE
//AVISO    EXEC PGM=IEFBR14
//ENDIF
```

O `IF` é avaliado na hora de decidir o próximo step, quando o retorno anterior já está disponível. A condição `STEP01.RC = 0` consulta o retorno do step anterior; `ABEND` testa terminação anormal. O `IEFBR14` do `ELSE` não faz nada: é um programa vazio usado para criar ou apagar data sets por meio de seus `DD`.

## Logs: onde olhar primeiro

Quando um job falha, o spool tem três data sets que contam a história:

- **JESMSGLG**: mensagens do JES, início e fim do job, erros de JCL e conversão.
- **JESJCL**: o JCL expandido, com símbolos substituídos e procedimentos abertos.
- **JESYSMSG**: mensagens do sistema durante a execução, incluindo alocação, abends e códigos IEC.

No SDSF, `ST` mostra o status do job, `LOG` abre o JESMSGLG e `OUT` lista as saídas. O `JESYSMSG` costuma apontar o data set e a operação que falharam; o `JESJCL` ajuda a confirmar se o `DD` foi montado como você imaginava.

Códigos de retorno não são todos iguais: `0000` é sucesso, `0004` é aviso, `0008` é erro e `0012` é erro grave. Um `ABEND` como `S0C7` indica dado numérico inválido, geralmente um campo `PIC 9` que recebeu texto; `S806` indica programa não encontrado na biblioteca. Erros de JCL aparecem antes da execução, muitas vezes no JESMSGLG.

## Checklist antes do submit

Confira os nomes dos data sets e o `DISP`; um `NEW` com nome já catalogado falha na alocação. Verifique se o `SPACE` cabe no volume e se o `DCB` combina com o programa. Use `TYPRUN=SCAN` para validar a sintaxe sem executar. E lembre-se de que `MSGCLASS` determina onde a saída aparece: sem ele, o relatório pode ir para uma classe que ninguém está olhando.
