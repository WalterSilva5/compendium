---
id: "numpy-operacoes"
category: "machine-learning"
course: "python-para-dados"
emoji: "⚡"
title: "Vetorização e broadcasting"
summary: "Operar arrays inteiros sem laço, entender broadcasting e agregar com eixo."
level: "intermediário"
minutes: 12
order: 5
symbol: ""
objectives:
  - "Aplicar operações elemento a elemento e funções universais"
  - "Prever o resultado de um broadcasting"
  - "Agregar por eixo com axis"
takeaways:
  - "Vetorize: opere o array inteiro, nunca item a item"
  - "Broadcasting estica dimensões de tamanho 1 automaticamente"
  - "axis=0 agrega por coluna; axis=1, por linha"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Dado `a = np.array([1, 2, 3])`, o que vale `a + 10`?","hint":"O escalar se espalha por todos os elementos.","choices":["[11, 12, 13]","[1, 2, 13]","Erro de dimensões"],"answer":"[11, 12, 13]","explanation":"Broadcasting: o escalar 10 é esticado para o shape do array e somado elemento a elemento."}
---

## Diga adeus ao laço

A regra de ouro do NumPy: se você escreveu `for` para percorrer um array, quase sempre há um jeito vetorizado — mais curto e dezenas de vezes mais rápido:

```python
notas = np.array([7.5, 8.0, 6.5, 9.0])

# lento e verboso
aprovados = [n >= 7 for n in notas]

# vetorizado
aprovados = notas >= 7  # array([ True,  True, False,  True])
```

Comparações, aritmética e funções matemáticas (`np.sqrt`, `np.exp`, `np.log`) funcionam no array inteiro de uma vez. São as chamadas **ufuncs**.

## Broadcasting: o esticamento automático

Quando os shapes diferem, o NumPy tenta **esticar** a dimensão de tamanho 1 para combinar:

```python
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m + np.array([10, 20, 30]))
# [[11 22 33]
#  [14 25 36]]
```

A linha `[10, 20, 30]` foi "esticada" para as duas linhas. A regra, da direita para a esquerda: dimensões iguais ou 1 combinam; qualquer outra diferença gera erro. Quando o erro aparece, imprima os `.shape` dos dois lados — o diagnóstico fica óbvio.

## Agregando com axis

```python
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.sum())          # 21 — tudo
print(m.sum(axis=0))    # [5 7 9] — por coluna
print(m.sum(axis=1))    # [ 6 15] — por linha
print(m.mean(axis=0))   # média por coluna
```

`axis` diz qual dimensão **colapsa**: `axis=0` desce pelas linhas (resultado por coluna), `axis=1` atravessa as colunas (resultado por linha). Vale para `sum`, `mean`, `max`, `std` e companhia.

## Máscaras booleanas

```python
notas = np.array([7.5, 8.0, 6.5, 9.0])
altas = notas[notas >= 8]  # [8.0 9.0]
```

Um array booleano como índice seleciona só os `True` — filtro e seleção numa linha, sem `if` dentro de laço.

> Próximo passo: do array à análise — estatísticas descritivas na prática.
