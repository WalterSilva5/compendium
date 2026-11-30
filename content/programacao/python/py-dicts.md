---
id: "py-dicts"
category: "programacao"
course: "python"
emoji: "🗂️"
title: "Dicionários: buscar por chave"
summary: "Guardar pares chave-valor, consultar com get, atualizar entradas e percorrer com items."
level: "iniciante"
minutes: 12
order: 6
symbol: ""
objectives:
  - "Criar dicionários com pares chave-valor"
  - "Consultar valores com segurança usando get"
  - "Atualizar, adicionar e percorrer entradas"
takeaways:
  - "Chaves identificam; valores guardam o conteúdo"
  - "get evita erro quando a chave não existe"
  - "items() percorre chave e valor juntos"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `idades.get('Ana', 0)` devolve se 'Ana' não está no dicionário?","hint":"O segundo argumento de get é o valor de reserva.","choices":["Gera KeyError","Devolve 0","Devolve None"],"answer":"Devolve 0","explanation":"get(chave, padrão) devolve o padrão quando a chave não existe, em vez de gerar erro."}
---

## Quando a posição não basta

A lista organiza por **posição**: o item 0, o item 1. Mas muitas informações têm um identificador natural: o aluno tem matrícula, o produto tem código, o contato tem nome. Nessas horas, procurar pela posição é incômodo — você quer perguntar "qual é a nota **da Ana**?", não "qual é a nota do item 2?".

O **dicionário** resolve isso guardando pares de **chave** e **valor** entre chaves:

```python
notas = {"Ana": 8.5, "Beto": 7.0, "Carla": 9.2}
print(notas["Ana"])  # 8.5
```

A chave identifica (geralmente um texto) e o valor guarda o conteúdo (qualquer coisa: número, texto, lista, até outro dicionário).

## Consultando sem quebrar

Acessar uma chave que não existe com colchetes gera `KeyError` e interrompe o programa. Para consultas incertas, existe o `get`:

```python
print(notas.get("Duda"))       # None — não quebrou
print(notas.get("Duda", 0.0))  # 0.0 — valor de reserva
```

O segundo argumento do `get` é o **valor de reserva**, devolvido quando a chave falta. É o jeito padrão de lidar com dados que podem estar incompletos, como respostas de um formulário ou de uma API.

## Adicionando e atualizando

Atribuir a uma chave nova **cria** a entrada; atribuir a uma chave existente **atualiza**:

```python
notas["Duda"] = 6.8   # cria
notas["Ana"] = 9.0    # atualiza: 8.5 vira 9.0
```

Para remover, `del` apaga pela chave e `pop` apaga **e devolve** o valor — o mesmo padrão das listas:

```python
del notas["Beto"]
```

## Percorrendo o dicionário

Um `for` direto no dicionário percorre as **chaves**:

```python
for nome in notas:
    print(nome, notas[nome])
```

Mas o mais legível costuma ser `items()`, que entrega chave e valor juntos:

```python
for nome, nota in notas.items():
    print(f"{nome}: {nota}")
```

Existem ainda `keys()` (só as chaves) e `values()` (só os valores), para quando você precisa de apenas um lado.

## Lista ou dicionário?

- Use **lista** quando a ordem importa e os itens são do mesmo tipo: notas de uma turma, tarefas do dia.
- Use **dicionário** quando cada item tem um identificador: nota **por** aluno, preço **por** produto.

Os dois se combinam o tempo todo: uma lista de dicionários representa, por exemplo, vários alunos cada um com nome e nota. É assim que dados em formato JSON costumam chegar nos programas reais.

> Próximo passo: pratique misturando funções, listas e dicionários num mini-projeto de cadastro.
