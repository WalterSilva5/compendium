---
id: "py-variaveis"
category: "programacao"
course: "python"
emoji: "🔤"
title: "Variáveis e tipos"
summary: "Guardar valores, reconhecer os tipos básicos e formatar texto."
level: "iniciante"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Criar variáveis e reatribuir valores"
  - "Diferenciar int, float, str e bool"
  - "Formatar strings com f-strings"
takeaways:
  - "Variável é um nome que aponta para um valor"
  - "O tipo define as operações possíveis"
  - "f-string junta texto e valor sem concatenar"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual é o tipo do valor 3.14 em Python?","hint":"Números com ponto decimal são de outro tipo.","choices":["int","float","str"],"answer":"float","explanation":"3.14 tem parte decimal, então é float. Números inteiros, como 3, são int."}
---

## Variáveis

Uma variável é um **nome** que aponta para um valor. Em Python você não declara o tipo: ele é inferido na atribuição.

```python
nome = "Ana"
idade = 28
altura = 1.68
estudando = True
```

Reatribuir troca o valor apontado. O nome continua o mesmo; o valor anterior deixa de ser referenciado (e o Python cuida da memória por você).

## Os quatro tipos básicos

- **int** — inteiros: `0`, `42`, `-7`
- **float** — decimais: `3.14`, `0.5`
- **str** — texto: `"olá"`, `'linha'`
- **bool** — verdadeiro/falso: `True`, `False`

O tipo importa porque define o que dá para fazer. `"2" + "3"` concatena e vira `"23"`; `2 + 3` soma e vira `5`. Misturar sem converter gera `TypeError`.

## f-strings

A forma mais legível de juntar texto e valores é a f-string:

```python
nome = "Ana"
idade = 28
print(f"{nome} tem {idade} anos")
```

Tudo dentro de `{}` é avaliado e inserido no texto. Dá para formatar números: `f"{altura:.2f}"` mostra duas casas decimais.

## Convertendo tipos

`int("42")` vira o número 42; `str(42)` vira o texto `"42"`; `float("1.5")` vira 1.5. Converta **antes** de operar quando o dado vem de fora (teclado, arquivo, API), porque esses dados chegam como texto.
