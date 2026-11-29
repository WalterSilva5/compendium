---
id: "pandas-intro"
category: "machine-learning"
course: "python-para-dados"
emoji: "📊"
title: "Pandas: primeiros passos"
summary: "As estruturas Series e DataFrame, a leitura de CSV e as primeiras seleções de linhas e colunas."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Criar e reconhecer Series e DataFrames"
  - "Ler um arquivo CSV e inspecionar sua estrutura"
  - "Selecionar colunas e filtrar linhas com loc, iloc e máscaras"
takeaways:
  - "DataFrame é uma tabela com índice nas linhas e nomes nas colunas"
  - "head e info dão o primeiro diagnóstico de qualquer arquivo"
  - "loc usa rótulos; iloc usa posições inteiras"
sources:
  - "pandas.pydata.org/docs — BSD-3-Clause"
  - "python.org — PSF-2.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual estrutura do pandas é bidimensional, com linhas e colunas rotuladas?","hint":"Ela é formada por várias Series alinhadas pelo mesmo índice.","choices":["DataFrame","Series","ndarray"],"answer":"DataFrame","explanation":"O DataFrame representa uma tabela. A Series é unidimensional e o ndarray, do NumPy, não possui rótulos de coluna."}
---

## Series e DataFrame

pandas é a biblioteca de referência para dados tabulares em Python. Ela é construída sobre o NumPy e traz duas estruturas centrais. Uma **Series** é um vetor unidimensional com rótulos no índice. Um **DataFrame** é uma tabela bidimensional: linhas com índice e colunas com nome, cada coluna funcionando como uma Series.

A convenção é importar como `pd`:

```python
import pandas as pd

idades = pd.Series([23, 41, 35], index=["ana", "bruno", "carla"])
print(idades["bruno"])   # 41
```

Para montar uma tabela, passe um dicionário em que cada chave vira coluna:

```python
df = pd.DataFrame({
    "nome": ["Ana", "Bruno", "Carla"],
    "idade": [23, 41, 35],
    "cidade": ["Recife", "Curitiba", "Recife"],
})
```

## Lendo um CSV

Na prática, os dados chegam em arquivo. `read_csv` cobre a maioria dos casos e aceita ajustes para separador, codificação e tipos:

```python
vendas = pd.read_csv(
    "vendas.csv",
    sep=",",
    encoding="utf-8",
    parse_dates=["data"],
)
```

`parse_dates` já converte a coluna para data, evitando uma etapa depois. Para arquivos grandes, `nrows=1000` permite espiar sem carregar tudo; `usecols` traz só o que interessa. Se o caminho for relativo, ele é resolvido a partir do diretório de onde o script foi executado.

## Reconhecendo a tabela

Antes de transformar qualquer coisa, olhe os dados. `head()` mostra as primeiras linhas, `shape` informa linhas e colunas, `info()` resume tipos e valores não nulos, `describe()` traz estatísticas das colunas numéricas.

```python
vendas.head()
vendas.shape          # (linhas, colunas)
vendas.info()
vendas["valor"].describe()
```

O `info()` é especialmente útil: se uma coluna tem 1000 linhas mas apenas 800 valores não nulos, há 200 ausentes. Essa pista evita conclusões erradas mais adiante. Já `dtypes` mostra o tipo de cada coluna — quando um valor numérico aparece como `object`, provavelmente há texto misturado ali.

## Selecionando colunas e linhas

Uma coluna isolada sai como Series com `vendas["valor"]`. Para um subconjunto de colunas, use lista dentro de colchetes — o resultado é um DataFrame:

```python
vendas["valor"]                 # Series
vendas[["data", "valor"]]       # DataFrame
```

Para linhas, há dois acessadores. `.loc` trabalha com rótulos e **inclui** o limite final; `.iloc` trabalha com posições inteiras e **exclui** o limite, como o fatiamento de listas.

```python
vendas.loc[0:2, ["data", "valor"]]   # rótulos 0, 1 e 2
vendas.iloc[0:2, [0, 1]]             # posições 0 e 1
```

Filtros booleanos são a forma mais comum de recortar linhas:

```python
caros = vendas[vendas["valor"] > 100]
recifes = vendas[(vendas["cidade"] == "Recife") & (vendas["valor"] > 50)]
```

Use `&`, `|` e `~` para combinar condições, sempre com parênteses em cada comparação. `and`, `or` e `not` do Python não funcionam vetorizados e geram erro.

## Um fluxo completo

Juntando as peças, um primeiro contato com um arquivo novo costuma ser: ler, inspecionar, filtrar e resumir.

```python
vendas = pd.read_csv("vendas.csv", parse_dates=["data"])
print(vendas.shape)
print(vendas[["data", "valor"]].head())
print(vendas[vendas["valor"] > 100]["valor"].mean())
```

Com essas operações você já responde perguntas simples e, principalmente, entende a forma dos dados antes de limpar ou modelar. Uma dica é imprimir resultados intermediários em vez de encadear dez operações de uma vez: quando algo sai errado, fica claro em qual etapa o problema apareceu.

Na próxima aula, o foco é justamente o que fazer quando aparecem nulos, tipos errados e datas em formatos diferentes.
