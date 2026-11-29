---
id: "pandas-limpeza"
category: "machine-learning"
course: "python-para-dados"
emoji: "🧹"
title: "Limpeza e transformação"
summary: "Tratar nulos, corrigir tipos, agrupar, combinar tabelas e lidar com datas em um fluxo reproduzível."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Diagnosticar nulos, duplicatas e tipos antes de transformar"
  - "Escolher entre remover e preencher valores ausentes"
  - "Usar groupby, merge e conversão de datas em um fluxo de limpeza"
takeaways:
  - "Limpeza começa com diagnóstico e termina com checagem de sanidade"
  - "Preencher nulo com zero pode esconder ausência e distorcer a análise"
  - "merge com validate evita a multiplicação silenciosa de linhas"
sources:
  - "pandas.pydata.org/docs — BSD-3-Clause"
  - "numpy.org — BSD-3-Clause"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual método substitui valores ausentes por um valor escolhido, como a mediana de uma coluna?","hint":"O nome vem do verbo preencher em inglês.","choices":["fillna","dropna","isna"],"answer":"fillna","explanation":"fillna preenche os ausentes; dropna remove as linhas ou colunas com nulo; isna apenas identifica onde eles estão."}
---

## Diagnóstico antes de transformar

Limpeza começa com perguntas, não com comandos. Quantas linhas existem? Quais colunas têm nulos? Os tipos fazem sentido? Há duplicatas? Um diagnóstico rápido evita decisões no escuro:

```python
df.info()
df.isna().sum().sort_values(ascending=False)
df.duplicated().sum()
df["estado"].value_counts(dropna=False)
```

Guarde o arquivo original intacto e escreva a limpeza em um script. Se algo der errado, você refaz o processo em vez de tentar desfazer alterações sobre um DataFrame já modificado.

## Valores nulos: remover ou preencher

`dropna` remove linhas ou colunas com ausentes; `fillna` substitui por um valor. A escolha depende do significado do nulo. Se a ausência é aleatória e pouca, descartar pode ser aceitável. Se a ausência carrega informação — cliente que nunca informou renda —, preencher com zero distorce a análise e esconde o padrão.

```python
df_sem_chave = df.dropna(subset=["cliente_id"])
df["idade"] = df["idade"].fillna(df["idade"].median())
df["cidade"] = df["cidade"].fillna("Desconhecida")
```

Para séries temporais, `ffill()` propaga o último valor válido, o que faz sentido em medições contínuas. Para categorias, uma categoria explícita como "Desconhecida" costuma ser melhor que a moda, porque preserva a informação de que o dado faltava. Registre a regra adotada: imputação é uma decisão de negócio, não um detalhe técnico.

## Tipos e datas

Números que chegam como texto são uma fonte clássica de erro: a coluna parece numérica, mas `mean()` falha ou concatena. `pd.to_numeric` converte e, com `errors="coerce"`, transforma o que não consegue interpretar em nulo — útil para detectar sujeira.

```python
df["preco"] = pd.to_numeric(df["preco"], errors="coerce")
df["data"] = pd.to_datetime(df["data"], errors="coerce", dayfirst=True)
df["mes"] = df["data"].dt.month
df["nome"] = df["nome"].str.strip().str.title()
```

`dayfirst=True` interpreta `03/04/2026` como 3 de abril, padrão brasileiro. Depois da conversão, o acessador `.dt` expõe ano, mês, dia da semana e diferenças entre datas; o acessador `.str` aplica operações de texto a cada elemento. Desconfie de conversões silenciosas: confira quantos valores viraram nulo depois de cada `to_numeric` ou `to_datetime`.

## Agrupando e resumindo

`groupby` separa as linhas por uma ou mais chaves e aplica uma agregação a cada grupo. É a ferramenta para responder "por loja", "por mês", "por categoria".

```python
resumo = (
    df.groupby("loja")
      .agg(
          receita=("valor", "sum"),
          ticket=("valor", "mean"),
          pedidos=("valor", "count"),
      )
      .sort_values("receita", ascending=False)
)
```

A agregação nomeada deixa o resultado legível: cada saída ganha um nome explícito. Cuidado com `count`, que ignora nulos, versus `size`, que conta linhas. E lembre que a média de médias não é a média geral quando os grupos têm tamanhos diferentes.

## Combinando tabelas e fechando o ciclo

Dados raramente vivem em um único arquivo. `merge` junta tabelas por uma chave, como um JOIN do SQL. O parâmetro `how` define o comportamento: `inner` mantém só correspondências, `left` preserva todas as linhas da esquerda, `outer` preserva todas.

```python
pedidos = pedidos.merge(
    clientes[["cliente_id", "nome", "cidade"]],
    on="cliente_id",
    how="left",
    validate="many_to_one",
)
```

`validate="many_to_one"` falha se a tabela da direita tiver chaves duplicadas, evitando a multiplicação silenciosa de linhas. Antes e depois do merge, compare `len(df)`: se o número cresceu sem explicação, há duplicidade na chave. Verifique também o tipo das chaves — `1` (inteiro) e `"1"` (texto) não casam. Para empilhar tabelas com as mesmas colunas, use `pd.concat`.

Uma limpeza bem-feita é reproduzível: script versionado, decisões documentadas e uma checagem final de sanidade (contagem de linhas, nulos restantes, intervalos de valores). Salve o resultado em CSV ou Parquet e mantenha o bruto separado. Assim, quando a fonte mudar, basta rodar de novo — e não reconstruir o raciocínio de memória.
