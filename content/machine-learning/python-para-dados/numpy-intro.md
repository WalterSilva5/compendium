---
id: "numpy-intro"
category: "machine-learning"
course: "python-para-dados"
emoji: "🔢"
title: "NumPy: arrays de verdade"
summary: "Criar ndarrays, entender shape e dtype, e por que array vence lista em dados numéricos."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Criar arrays com np.array e funções geradoras"
  - "Ler shape, dtype e ndim de qualquer array"
  - "Indexar e fatiar em uma e duas dimensões"
takeaways:
  - "ndarray é homogêneo e contíguo: rápido e econômico"
  - "shape descreve as dimensões; dtype, o tipo dos elementos"
  - "Fatia de array é visão, não cópia"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `np.zeros((2, 3))` cria?","hint":"A tupla descreve as dimensões.","choices":["Um array 2x3 de zeros","Um array de 6 uns","Um erro, pois falta o dtype"],"answer":"Um array 2x3 de zeros","explanation":"A tupla (2, 3) é o shape: 2 linhas e 3 colunas, preenchidas com zero. O dtype padrão é float64."}
---

## Por que não usar listas?

Listas guardam ponteiros para objetos espalhados na memória — flexível, mas lento para milhões de números. O `ndarray` do NumPy guarda valores **homogêneos e contíguos**, o que permite operações em C, de uma vez, sem laço Python. É a base sobre a qual pandas e scikit-learn são construídos.

```python
import numpy as np

a = np.array([1, 2, 3, 4])
print(a * 2)  # [2 4 6 8] — sem laço, sem list comprehension
```

Multiplicar a lista `[1, 2, 3, 4] * 2` repetiria os elementos; no array, multiplica cada um. Essa semântica elemento a elemento é o coração do NumPy.

## Criando arrays

```python
np.zeros((2, 3))          # 2 linhas x 3 colunas de 0.0
np.ones(5)                # [1. 1. 1. 1. 1.]
np.arange(0, 10, 2)       # [0 2 4 6 8], como um range em array
np.linspace(0, 1, 5)      # 5 valores igualmente espaçados
```

## Anatomia: shape, ndim, dtype

```python
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.shape)  # (2, 3) — 2 linhas, 3 colunas
print(m.ndim)   # 2 dimensões
print(m.dtype)  # int64
```

O `dtype` fixo é o segredo do desempenho — e a armadilha clássica: misturar `int` e `float` promove tudo para `float`; misturar número e texto vira tudo texto.

## Indexação e fatiamento

```python
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m[0, 2])    # 3 — linha 0, coluna 2
print(m[:, 1])    # [2 5] — todas as linhas, coluna 1
print(m[1, :2])   # [4 5] — linha 1, colunas 0 e 1
```

Atenção: a fatia é uma **visão** do original, não uma cópia — alterar a fatia altera o array. Para independência, use `.copy()`.

> Próximo passo: operações vetorizadas e broadcasting.
