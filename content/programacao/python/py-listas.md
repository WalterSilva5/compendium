---
id: "py-listas"
category: "programacao"
course: "python"
emoji: "📚"
title: "Listas: guardar vários valores"
summary: "Criar listas, acessar por posição, adicionar e remover itens e percorrer com for."
level: "iniciante"
minutes: 12
order: 5
symbol: ""
objectives:
  - "Criar e acessar itens de uma lista por posição"
  - "Adicionar e remover itens com append, pop e remove"
  - "Percorrer listas com for e fatiar intervalos"
takeaways:
  - "Índices começam em 0; -1 é o último item"
  - "append adiciona no fim; pop retira e devolve"
  - "Fatiar com [início:fim] cria uma lista nova, sem alterar a original"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Dada a lista `frutas = ['maçã', 'banana', 'uva']`, o que `frutas[1]` devolve?","hint":"O primeiro índice é 0, não 1.","choices":["'maçã'","'banana'","'uva'"],"answer":"'banana'","explanation":"Índices começam em 0: 0 é 'maçã', 1 é 'banana' e 2 é 'uva'."}
---

## Uma variável, vários valores

Até aqui, cada variável guardava um valor só. Mas uma turma tem vários alunos, um carrinho tem vários produtos. Para isso existe a **lista**: uma sequência ordenada de valores entre colchetes, separados por vírgula.

```python
notas = [7.5, 8.0, 6.5, 9.0]
nomes = ["Ana", "Beto", "Carla"]
```

A lista pode misturar tipos, mas na prática quase sempre guardamos coisas do mesmo tipo — fica mais fácil de entender e de processar.

## Acessando por posição

Cada item tem um **índice**, e a contagem começa em **0**:

```python
nomes = ["Ana", "Beto", "Carla"]
print(nomes[0])   # Ana
print(nomes[2])   # Carla
```

Índice negativo conta de trás para frente: `-1` é o último item, `-2` o penúltimo. É um atalho prático para pegar o fim da lista sem saber o tamanho dela.

```python
print(nomes[-1])  # Carla
```

Tentar um índice que não existe gera `IndexError`. Antes de acessar uma posição calculada, vale conferir o tamanho com `len()`.

## Adicionando e removendo

Listas crescem e encolhem durante o programa:

```python
tarefas = ["estudar"]
tarefas.append("treinar")   # ["estudar", "treinar"]
tarefas.append("ler")       # ["estudar", "treinar", "ler"]

feita = tarefas.pop()       # retira "ler" e devolve
print(feita)                # ler
print(tarefas)              # ["estudar", "treinar"]
```

- `append(item)` coloca no **fim**.
- `pop()` retira do fim **e devolve** o valor — útil quando você precisa usar o que saiu.
- `pop(0)` retira do começo (mais lento em listas grandes).
- `remove(item)` retira pela **primeira ocorrência do valor**.

## Percorrendo com for

O `for` e a lista foram feitos um para o outro:

```python
for nome in nomes:
    print(f"Bom dia, {nome}!")
```

Se você precisa da posição junto, `enumerate` entrega os dois:

```python
for posicao, nome in enumerate(nomes):
    print(f"{posicao}: {nome}")
```

## Fatiando intervalos

Colchetes com dois-pontos recortam um pedaço da lista — `[início:fim]`, onde o fim **não entra** no resultado:

```python
letras = ["a", "b", "c", "d", "e"]
print(letras[1:4])  # ["b", "c", "d"]
print(letras[:2])   # ["a", "b"] — do começo até 2
print(letras[3:])   # ["d", "e"] — de 3 até o fim
```

A fatia cria uma lista **nova**; a original continua intacta. Isso é útil para processar parte dos dados sem medo de estragar o resto.

> Próximo passo: associar chaves a valores com dicionários no exercício da aula.
