---
id: "numpy-analise"
category: "machine-learning"
course: "python-para-dados"
emoji: "📈"
title: "Estatística descritiva com NumPy"
summary: "Resumir dados com média, desvio e percentis, lidar com ausentes e ler uma distribuição."
level: "intermediário"
minutes: 12
order: 6
symbol: ""
objectives:
  - "Resumir um vetor com média, mediana, desvio e percentis"
  - "Tratar valores ausentes com NaN e nanfunções"
  - "Normalizar dados com z-score"
takeaways:
  - "Média resume, desvio conta o espalhamento, percentis mostram a forma"
  - "NaN contamina contas: use np.nanmean e filtros"
  - "z-score coloca variáveis diferentes na mesma escala"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que `np.mean([7.5, np.nan, 8.0])` devolve nan?","hint":"NaN representa ausência, não zero.","choices":["Porque a média excede o limite","Porque NaN se propaga por qualquer conta","Porque o array é curto demais"],"answer":"Porque NaN se propaga por qualquer conta","explanation":"NaN (Not a Number) contamina operações: qualquer conta com NaN resulta em NaN. Use np.nanmean para ignorar os ausentes."}
---

## O resumo em cinco números

Antes de qualquer modelo, descreva os dados. Com um vetor de idades de clientes:

```python
idades = np.array([23, 35, 31, 42, 28, 35, 56, 23, 31, 29])

print(idades.mean())              # 33.3 — o centro
print(np.median(idades))          # 30.5 — o meio ordenado
print(idades.std())               # ~9.5 — o espalhamento
print(np.percentile(idades, 90))  # 90% têm até essa idade
```

- **Média** é sensível a extremos (um milionário na amostra distorce tudo).
- **Mediana** resiste a eles — por isso renda se resume por mediana.
- **Desvio padrão** diz o quanto os valores variam em torno da média.
- **Percentis** mostram a forma: `percentile(x, 90)` é o valor abaixo do qual estão 90% dos dados.

## O problema do ausente

Dados reais têm buracos, representados por `NaN`. O perigo: ele **contamina** qualquer conta:

```python
v = np.array([7.5, np.nan, 8.0])
print(v.mean())     # nan — inútil
print(np.nanmean(v))  # 7.75 — ignora os ausentes
```

As `nanfunções` (`nanmean`, `nansum`, `nanstd`) ignoram os buracos. Alternativa: filtrar com máscara — `v[~np.isnan(v)]` — quando você precisa dos valores limpos para continuar.

## Normalizando com z-score

Comparar altura (metros) com renda (reais) não faz sentido direto — escalas diferentes. O **z-score** mede a distância da média em desvios padrão, colocando tudo na mesma régua:

```python
z = (idades - idades.mean()) / idades.std()
```

Valores perto de 0 são típicos; acima de 3 ou abaixo de −3, suspeitos — candidatos a outlier. Essa padronização também ajuda algoritmos de ML que sofrem com escalas desiguais.

> Fim do bloco NumPy. Para tabelas rotuladas e limpeza, volte ao pandas; para o primeiro modelo, o sklearn.
