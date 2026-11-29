---
id: "powerbi-dax"
category: "big-data"
course: "power-bi"
emoji: "📈"
title: "DAX para análises"
summary: "Medidas, contexto de filtro e CALCULATE: a base para cálculos confiáveis e performáticos no Power BI."
level: "intermediário"
minutes: 13
order: 2
symbol: ""
objectives:
  - "Diferenciar medidas de colunas calculadas"
  - "Explicar contexto de linha, contexto de filtro e transição de contexto"
  - "Usar CALCULATE com ALL, KEEPFILTERS e inteligência temporal"
takeaways:
  - "Medidas não ocupam espaço e respondem ao filtro do visual"
  - "CALCULATE substitui o contexto de filtro das colunas indicadas"
  - "DIVIDE e variáveis evitam erros e cálculos repetidos"
sources:
  - "learn.microsoft.com/dax — referência; material autoral, sem cópia"
  - "dax.guide — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"Qual função altera o contexto de filtro de uma expressão DAX?","hint":"Ela recebe a expressão como primeiro argumento e os filtros em seguida.","choices":["CALCULATE","SUM","RELATED"],"answer":"CALCULATE","explanation":"CALCULATE avalia a expressão em um contexto de filtro modificado pelos argumentos seguintes. SUM apenas soma uma coluna, e RELATED busca um valor em uma tabela relacionada."}
---

## Medida ou coluna calculada

As duas coisas parecem iguais no editor, mas têm papéis diferentes. Uma **coluna calculada** é avaliada durante a atualização do modelo e gravada linha a linha. Ela ocupa espaço, aumenta o tamanho do arquivo e só é recalculada na próxima atualização. Serve para gerar chaves, faixas e atributos que serão usados em filtros ou relações.

```dax
Margem = fVendas[receita] - fVendas[custo]

Faixa de valor =
IF(fVendas[valor] >= 1000, "Alto",
   IF(fVendas[valor] >= 300, "Médio", "Baixo"))
```

Uma **medida** não é armazenada. Ela é calculada no momento da consulta, dentro do contexto do visual, e por isso reage a qualquer segmentação. É o formato certo para totais, médias, percentuais e comparações.

```dax
Receita = SUM(fVendas[valor])
Clientes = DISTINCTCOUNT(fVendas[cliente_id])
Ticket Médio = DIVIDE([Receita], [Clientes])
```

A regra prática: use coluna calculada quando o valor precisa existir como atributo — para fatiar, agrupar ou relacionar. Use medida para tudo que é número agregado.

## Contexto de linha e contexto de filtro

O **contexto de linha** existe quando uma expressão é avaliada linha a linha: em colunas calculadas e em funções iteradoras como `SUMX`. Nele, `fVendas[valor]` se refere ao valor daquela linha.

O **contexto de filtro** existe em visuais e medidas: é o conjunto de filtros ativo — ano selecionado, loja escolhida, produto filtrado. `SUM(fVendas[valor])` soma apenas as linhas que passam por esses filtros.

O ponto que confunde é a **transição de contexto**. Quando uma medida é chamada dentro de um contexto de linha, o DAX converte os valores daquela linha em filtros. É o que permite escrever:

```dax
Receita por Cliente = SUMX(dCliente, [Receita])
```

Cada iteração do `SUMX` percorre uma linha de `dCliente` e cria um contexto de linha. Ao chamar a medida `[Receita]`, o motor converte o cliente daquela linha em filtro e calcula apenas as vendas dele; o `SUMX` então soma os resultados. Sem a transição, a medida veria a tabela inteira em todas as iterações.

## CALCULATE na prática

`CALCULATE` é a função mais importante do DAX. Ela avalia uma expressão depois de **substituir** o filtro das colunas indicadas. Se o visual já filtra `uf = "RJ"` e a medida aplica `uf = "SP"`, vale SP.

```dax
Receita SP = CALCULATE([Receita], dLoja[uf] = "SP")
```

Para manter o filtro existente e apenas restringir, use `KEEPFILTERS`:

```dax
Receita SP com filtro =
CALCULATE([Receita], KEEPFILTERS(dLoja[uf] = "SP"))
```

Para calcular participação sobre o total, remova os filtros da dimensão:

```dax
% do Total =
DIVIDE([Receita], CALCULATE([Receita], ALL(dProduto)))
```

`ALL` ignora os filtros daquela tabela, mas preserva os demais — se o relatório está filtrado por ano, o denominador continua sendo o total do ano. `REMOVEFILTERS` faz o mesmo de forma mais explícita para quem lê. Já `FILTER` cria uma tabela filtrada e é útil para condições que um filtro simples não expressa:

```dax
Receita acima de 1.000 =
CALCULATE([Receita], FILTER(fVendas, fVendas[valor] > 1000))
```

Atenção: `FILTER` sobre a tabela fato percorre linha a linha e custa caro. Quando a condição é uma comparação direta de coluna, prefira `CALCULATE([Receita], fVendas[valor] > 1000)`.

## Inteligência temporal

Comparações no tempo dependem de uma tabela de datas contínua e marcada como tabela de datas. Com ela, funções prontas resolvem o que seria trabalhoso:

```dax
Receita Ano Anterior =
CALCULATE([Receita], SAMEPERIODLASTYEAR(dCalendario[data]))

Receita Acumulada no Ano =
CALCULATE([Receita], DATESYTD(dCalendario[data]))
```

Essas funções devolvem conjuntos de datas, e o `CALCULATE` aplica esse conjunto como filtro. Sem uma tabela de datas íntegra, o resultado sai incompleto em meses sem vendas — motivo suficiente para nunca usar a data da própria fato como calendário.

## Boas práticas

Comece pelas medidas base e derive as demais. Uma medida `[Receita]` bem definida evita repetir `SUM(...)` em vinte fórmulas e centraliza uma eventual mudança de regra. Para percentuais, use `DIVIDE`, que devolve vazio em vez de erro quando o denominador é zero.

Variáveis deixam a fórmula legível e evitam recomputar a mesma expressão:

```dax
Ticket vs Meta =
VAR Ticket = DIVIDE([Receita], [Pedidos])
VAR Meta = 250
RETURN
    DIVIDE(Ticket - Meta, Meta)
```

Outros cuidados que aparecem em modelos reais: não crie relação bidirecional sem necessidade, prefira o esquema em estrela, evite iterar a tabela fato com `SUMX` quando uma agregação simples resolve, e documente as medidas com descrição e formato. Um modelo com poucas medidas claras é mais fácil de manter do que um com dezenas de variações quase iguais.
