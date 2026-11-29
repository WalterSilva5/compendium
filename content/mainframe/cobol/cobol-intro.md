---
id: "cobol-intro"
category: "mainframe"
course: "cobol"
emoji: "🏛️"
title: "COBOL: a estrutura"
summary: "As quatro divisões, o formato fixo e um primeiro programa COBOL que declara dados e executa instruções."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Nomear as quatro divisões de um programa COBOL e a função de cada uma"
  - "Ler as colunas do formato fixo e distinguir Área A de Área B"
  - "Declarar campos com PICTURE e executar um programa simples com DISPLAY"
takeaways:
  - "IDENTIFICATION, ENVIRONMENT, DATA e PROCEDURE aparecem sempre nessa ordem"
  - "PIC X guarda texto; PIC 9 guarda dígitos; V marca o ponto decimal implícito"
  - "GOBACK ou STOP RUN encerra o programa sem cair no parágrafo seguinte"
sources:
  - "ibm.com/docs/cobol (referência) — material autoral"
  - "gnucobol.sourceforge.io — GFDL-1.3"
exercise: {"type":"quiz","question":"Em qual divisão do COBOL os campos de trabalho e os registros de arquivo são declarados?","hint":"É a divisão que descreve a forma dos dados, não o fluxo do programa.","choices":["DATA DIVISION","IDENTIFICATION DIVISION","PROCEDURE DIVISION"],"answer":"DATA DIVISION","explanation":"A DATA DIVISION contém FILE SECTION, WORKING-STORAGE SECTION e outras áreas de dados. A PROCEDURE DIVISION contém os comandos; a IDENTIFICATION DIVISION traz os metadados do programa."}
---

## Uma linguagem feita para durar

COBOL (Common Business-Oriented Language) nasceu em 1959, de um esforço conjunto de fabricantes e usuários liderado pelo CODASYL. O objetivo era uma linguagem legível por pessoas de negócio, capaz de descrever registros, arquivos e relatórios sem depender dos detalhes de uma máquina. A influência do trabalho de Grace Hopper em compiladores e na linguagem FLOW-MATIC é parte dessa história.

Seis décadas depois, COBOL ainda processa folha de pagamento, seguros, previdência e transações bancárias. Não é nostalgia: sistemas com milhões de linhas, regras de negócio testadas por décadas e requisitos de precisão decimal continuam rodando. O GnuCOBOL é um compilador livre que permite estudar e executar a linguagem fora do mainframe.

## As quatro divisões

Todo programa COBOL é organizado em divisões, sempre na mesma ordem:

- **IDENTIFICATION DIVISION**: identifica o programa, com `PROGRAM-ID`, autor e comentários.
- **ENVIRONMENT DIVISION**: descreve o ambiente, como os arquivos e o computador de destino.
- **DATA DIVISION**: declara os dados, incluindo registros de arquivo e variáveis de trabalho.
- **PROCEDURE DIVISION**: contém as instruções que o programa executa.

As divisões são capítulos com ordem fixa. A `PROCEDURE DIVISION` não pode vir antes da `DATA DIVISION`, e cada divisão tem seções próprias. Em programas pequenos, a `ENVIRONMENT DIVISION` pode ser mínima ou omitida quando não há arquivos, mas a `IDENTIFICATION` e a `PROCEDURE` são obrigatórias.

## O formato fixo

O COBOL clássico usa cartões perfurados, e a herança aparece nas colunas do código-fonte:

- colunas 1 a 6: número de sequência, geralmente ignorado;
- coluna 7: indicador, com `*` para comentário e `-` para continuação;
- colunas 8 a 11: **Área A**, onde começam divisões, seções, parágrafos e níveis `01` e `77`;
- colunas 12 a 72: **Área B**, onde ficam as instruções;
- colunas 73 a 80: identificação, ignorada pelo compilador.

Compiladores modernos aceitam **formato livre**, no qual a indentação não segue essas colunas. No GnuCOBOL, a opção `-free` ativa esse modo. Vale conhecer o formato fixo porque muito código em produção ainda depende dele, e um `DISPLAY` na coluna errada pode virar erro de compilação.

## Dados com PICTURE

A `DATA DIVISION` descreve a forma de cada campo. O nível `01` é um registro; níveis maiores, como `05`, são subcampos:

```cobol
       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01 CLIENTE.
          05 NOME      PIC X(30).
          05 IDADE     PIC 9(03).
          05 SALDO     PIC 9(7)V99.
```

`PIC X(30)` reserva 30 posições alfanuméricas, preenchidas com espaços à direita. `PIC 9(03)` guarda três dígitos. `PIC 9(7)V99` representa um valor com sete dígitos inteiros e dois decimais; o `V` é um ponto decimal implícito e não ocupa espaço. Para valores monetários, essa representação evita os erros de representação do ponto flutuante.

O `S` indica sinal, e cláusulas como `USAGE COMP-3` mudam a forma de armazenamento para decimal empacotado, comum em arquivos de mainframe. Um item de grupo, como `CLIENTE`, não tem `PIC`: ele apenas agrupa os subcampos. A cláusula `VALUE` define o valor inicial.

## O primeiro programa

```cobol
       IDENTIFICATION DIVISION.
       PROGRAM-ID. OLA.
       ENVIRONMENT DIVISION.
       CONFIGURATION SECTION.
       SOURCE-COMPUTER. GNUCOBOL.
       OBJECT-COMPUTER. GNUCOBOL.
       DATA DIVISION.
       WORKING-STORAGE SECTION.
       01 NOME PIC X(20) VALUE "MUNDO".
       PROCEDURE DIVISION.
       PRINCIPAL.
           DISPLAY "OLA, " FUNCTION TRIM(NOME).
           STOP RUN.
```

`PROGRAM-ID` dá nome ao programa. `DISPLAY` escreve na saída padrão. `FUNCTION TRIM` remove os espaços à direita que o `PIC X(20)` acrescenta; é uma função intrínseca do COBOL 2002, suportada pelo GnuCOBOL. `STOP RUN` encerra a execução.

O parágrafo `PRINCIPAL` começa na Área A, e as instruções ficam na Área B. Se o programa tivesse outro parágrafo depois, sem `STOP RUN` ou `GOBACK`, a execução continuaria nele por queda — um dos erros mais comuns de quem vem de linguagens com blocos explícitos.

```bash
cobc -x ola.cob
./ola
```

`cobc -x` gera um executável com o nome do fonte. Se o código estiver em formato livre, acrescente `-free`. Para escolher outro nome de saída, use `-o`. O compilador avisa sobre campos não usados e instruções obsoletas; trate os avisos como dívida, não como ruído.

Programas COBOL crescem em torno de dados: primeiro se declara o registro, depois se lê, valida, calcula e grava. As próximas aulas seguem esse fluxo com arquivos e parágrafos.
