---
id: "abap-relatorios"
category: "sap"
course: "abap"
emoji: "📊"
title: "Relatórios e dicionário"
summary: "Como ler dados com SELECT, processar internal tables, montar ALV e usar o dicionário de dados."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Ler dados com SELECT restringindo colunas e linhas"
  - "Percorrer e localizar linhas em internal tables"
  - "Gerar uma saída ALV e reaproveitar tipos do dicionário de dados"
takeaways:
  - "Toda leitura de banco deve ser verificada com sy-subrc"
  - "Internal tables trabalham em memória; evite copiar linhas sem necessidade"
  - "O dicionário centraliza tipos e evita programas-ilha"
sources:
  - "help.sap.com (referência) — material autoral"
  - "ABAP Keyword Documentation, help.sap.com/abapdocu (referência) — material autoral"
exercise: {"type":"quiz","question":"Depois de executar READ TABLE, como o programa sabe se a linha foi encontrada?","hint":"É a mesma variável de sistema usada após SELECT e outras operações.","choices":["Verificando se sy-subrc = 0","Verificando se sy-tabix = 0","Lendo sy-datum"],"answer":"Verificando se sy-subrc = 0","explanation":"sy-subrc recebe 0 quando a leitura encontra a linha e 4 quando não encontra; sy-tabix guarda o índice, não o resultado."}
---

## SELECT com critério

O comando `SELECT` lê dados do banco. A forma clássica traz linhas para uma tabela interna:

```abap
DATA: lt_clientes TYPE STANDARD TABLE OF zcliente,
      ls_cliente  TYPE zcliente.

SELECT *
  FROM zcliente
  INTO TABLE lt_clientes
  WHERE ativo = 'X'.

IF sy-subrc = 0.
  WRITE: / 'Registros encontrados:', lines( lt_clientes ).
ENDIF.
```

`sy-subrc` é a variável de sistema que informa o resultado da última operação: `0` significa sucesso com pelo menos uma linha; `4`, nenhuma linha encontrada; outros valores indicam erro. Verificar `sy-subrc` não é opcional em código de produção.

Evite `SELECT *` quando só precisa de duas colunas. Cada campo lido custa tempo e memória. Liste o que vai usar e restrinja com `WHERE`. Em bases grandes, um `SELECT` sem condição pode travar o sistema; em ABAP, isso afeta todos os usuários do ambiente.

## Internal tables: trabalhar em memória

Uma **internal table** é uma coleção de linhas na memória do servidor de aplicação. O tipo mais comum é a `STANDARD TABLE`, que mantém a ordem de inserção e permite acesso por índice.

```abap
DATA: lt_nomes TYPE STANDARD TABLE OF string,
      lv_nome  TYPE string.

APPEND 'Ana' TO lt_nomes.
APPEND 'Bruno' TO lt_nomes.
APPEND 'Carla' TO lt_nomes.

LOOP AT lt_nomes INTO lv_nome.
  WRITE: / lv_nome.
ENDLOOP.
```

Para encontrar uma linha específica:

```abap
READ TABLE lt_clientes INTO ls_cliente WITH KEY id = 10.
IF sy-subrc = 0.
  WRITE: / 'Cliente:', ls_cliente-nome.
ELSE.
  WRITE: / 'Cliente não encontrado'.
ENDIF.
```

`LOOP AT` percorre todas as linhas. `READ TABLE` busca por chave e é mais eficiente que um loop manual. Para ordenar, `SORT lt_clientes BY nome`. Para limpar, `CLEAR lt_clientes`. Para saber o tamanho, `lines( lt_clientes )`.

Quando a tabela é grande, `FIELD-SYMBOLS` ou referências evitam copiar cada linha para uma work area. É uma otimização importante, mas só depois de o código estar correto.

## ALV: relatório com cara de SAP

ALV (ABAP List Viewer) transforma uma tabela interna em uma grade com colunas, ordenação, filtros e exportação. O jeito moderno usa a classe `cl_salv_table`:

```abap
DATA: lo_alv TYPE REF TO cl_salv_table.

cl_salv_table=>factory(
  IMPORTING r_salv_table = lo_alv
  CHANGING  t_table      = lt_clientes ).

lo_alv->display( ).
```

Com poucas linhas, você ganha uma saída interativa. A partir daí, é possível ajustar títulos de coluna, esconder campos técnicos, definir totais e agrupar. O ALV não substitui um bom modelo de dados: se a tabela interna tem colunas demais, a grade fica ilegível mesmo bonita.

## Dicionário de dados: a fonte dos tipos

O **dicionário de dados** (transação `SE11`) é o catálogo de definições do sistema. Nele ficam tabelas, estruturas, domínios e elementos de dados.

- **Domínio**: define as características técnicas de um campo (tipo, tamanho) e, opcionalmente, os valores permitidos.
- **Elemento de dados**: dá significado ao campo, com rótulos e documentação; aponta para um domínio.
- **Tabela transparente**: representa uma tabela física no banco, com campos que referenciam elementos de dados.

Criar uma tabela `Z` no dicionário e usá-la no programa é o fluxo normal de um desenvolvimento. O dicionário garante consistência: o mesmo campo tem o mesmo tipo em todos os programas, e a documentação fica centralizada. Se você inventa tipos soltos no código, cada programa vira uma ilha.

## Performance e boas práticas

Três hábitos evitam a maior parte dos problemas: restrinja a leitura no banco (`WHERE`), traga só as colunas necessárias e processe em memória com a estrutura adequada. Para relatórios grandes, considere `PACKAGE SIZE` para ler em blocos e evitar estouro de memória.

Meça antes de otimizar. O depurador e o `ST05` (trace SQL) mostram o que realmente está lento. Muitas vezes o gargalo não é o `SELECT`, e sim um loop que faz uma consulta por linha — o padrão que gera centenas de idas ao banco.
