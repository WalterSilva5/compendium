---
id: "arvores-busca"
category: "ciencia-da-computacao"
course: "estruturas-de-dados"
emoji: "🌳"
title: "Árvores e busca"
summary: "Árvores binárias de busca, altura, percursos BFS/DFS e o risco de degenerar em lista."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Aplicar a propriedade de ordenação de uma BST"
  - "Implementar busca e inserção iterativas"
  - "Percorrer uma árvore em largura e em profundidade"
takeaways:
  - "Na BST, menores ficam à esquerda e maiores à direita"
  - "O custo das operações é O(h), onde h é a altura"
  - "Inserções ordenadas degeneram a árvore e destroem o ganho"
sources:
  - "opendatastructures.org — CC BY 2.5 CA"
  - "MIT OpenCourseWare 6.006 — CC BY-NC-SA 4.0"
exercise: {"type":"quiz","question":"O que o percurso em ordem (esquerda, nó, direita) de uma BST produz?","hint":"A propriedade de ordenação coloca menores à esquerda e maiores à direita.","choices":["Os valores em ordem crescente","Os valores em ordem decrescente","Os valores por nível, da raiz para baixo"],"answer":"Os valores em ordem crescente","explanation":"Visitar a subárvore esquerda, depois o nó e depois a direita respeita a ordem da BST e produz a sequência crescente."}
---

## O que é uma árvore

Uma árvore é uma estrutura hierárquica formada por nós conectados por arestas, sem ciclos. Existe um nó **raiz**, e cada nó pode ter filhos. Nós sem filhos são **folhas**. A **profundidade** de um nó é a distância até a raiz; a **altura** da árvore é a maior profundidade entre todas as folhas.

Em uma árvore binária, cada nó tem no máximo dois filhos, convencionalmente chamados esquerda e direita. Essa restrição simplifica a implementação e sustenta várias estruturas importantes: árvores de busca, heaps e árvores de expressão.

```python
class No:
    def __init__(self, valor):
        self.valor = valor
        self.esquerda = None
        self.direita = None
```

A árvore inteira é representada pela referência à raiz. Uma árvore vazia é simplesmente `None`. Esse estilo de representação encadeada é o mais didático; em bancos de dados e sistemas de arquivos, os nós costumam ficar em páginas de disco, o que muda as decisões de projeto.

## A regra da árvore binária de busca

Uma **BST** (*Binary Search Tree*) adiciona uma invariante: para qualquer nó, todos os valores da subárvore esquerda são menores que o valor do nó, e todos os da direita são maiores. Valores duplicados precisam de uma convenção — normalmente ficam à direita ou são contados em um campo próprio.

```python
#        50
#       /  \
#     30    70
#    /  \     \
#  20   40    80
raiz = No(50)
raiz.esquerda = No(30)
raiz.direita = No(70)
raiz.esquerda.esquerda = No(20)
raiz.esquerda.direita = No(40)
raiz.direita.direita = No(80)
```

A invariante vale para a subárvore inteira, não apenas para os filhos diretos. É isso que permite descartar metade dos nós a cada comparação. Se a árvore estiver balanceada, a busca é O(log n); se estiver degenerada, chega a O(n).

## Busca e inserção

A busca desce pela árvore comparando o alvo com o valor atual:

```python
def buscar(raiz, alvo):
    atual = raiz
    while atual is not None:
        if alvo == atual.valor:
            return True
        if alvo < atual.valor:
            atual = atual.esquerda
        else:
            atual = atual.direita
    return False
```

A versão iterativa evita a pilha de recursão e é fácil de ler. A versão recursiva é mais curta, mas pode estourar a pilha em árvores muito profundas.

A inserção procura a posição vazia onde o novo valor deve ficar e cria um nó ali:

```python
def inserir(raiz, valor):
    if raiz is None:
        return No(valor)
    if valor < raiz.valor:
        raiz.esquerda = inserir(raiz.esquerda, valor)
    elif valor > raiz.valor:
        raiz.direita = inserir(raiz.direita, valor)
    return raiz
```

A remoção é o caso mais delicado. Remover uma folha é trivial; remover um nó com um filho exige reconectar esse filho ao avô; remover um nó com dois filhos normalmente substitui o valor pelo **sucessor em ordem** (o menor da subárvore direita) e remove o sucessor de sua posição original.

## Altura e o problema do desbalanceamento

O custo de busca, inserção e remoção é proporcional à altura h, não ao número de nós n. Em uma árvore perfeitamente balanceada, h ≈ log₂ n. Com 1 milhão de nós, são cerca de 20 comparações. Em uma árvore degenerada, h = n, e a estrutura vira uma lista ligada disfarçada.

O pior cenário acontece com inserções em ordem crescente:

```python
raiz = None
for valor in [10, 20, 30, 40, 50]:
    raiz = inserir(raiz, valor)
# cada nó só tem filho à direita
```

Cada nova chave é maior que todas as anteriores e desce sempre pela direita. A altura cresce linearmente. Para evitar isso, existem árvores balanceadas: AVL, rubro-negra e B, entre outras. Elas fazem rotações após inserções e remoções para manter a altura em O(log n), ao custo de mais complexidade no código.

Bancos de dados costumam usar B-trees, que têm muitos filhos por nó. O objetivo é o mesmo: manter a altura baixa para reduzir acessos a disco, que são ordens de grandeza mais caros do que comparações na memória.

## BFS e DFS

Percorrer uma árvore significa visitar todos os nós em alguma ordem. As duas famílias principais são **BFS** (busca em largura) e **DFS** (busca em profundidade).

A BFS usa uma fila e visita nível por nível:

```python
from collections import deque

def bfs(raiz):
    if raiz is None:
        return
    fila = deque([raiz])
    while fila:
        no = fila.popleft()
        print(no.valor)
        if no.esquerda:
            fila.append(no.esquerda)
        if no.direita:
            fila.append(no.direita)
```

A DFS usa uma pilha — ou a pilha de recursão — e mergulha o máximo possível antes de voltar. Suas três variações mudam a ordem em que o nó é visitado:

```python
def em_ordem(no):
    if no is None:
        return
    em_ordem(no.esquerda)
    print(no.valor)
    em_ordem(no.direita)

def pre_ordem(no):
    if no is None:
        return
    print(no.valor)
    pre_ordem(no.esquerda)
    pre_ordem(no.direita)
```

O percurso **em ordem** produz os valores em ordem crescente em uma BST. O **pré-ordem** é útil para copiar ou serializar a árvore, porque o pai aparece antes dos filhos. O **pós-ordem** aparece em cálculos que dependem dos filhos, como avaliar uma árvore de expressão ou liberar memória de baixo para cima.

Com isso, você tem o repertório básico para escolher entre array, lista, pilha, fila e árvore. A pergunta que guia a escolha continua a mesma: quais operações serão frequentes e qual custo você aceita pagar por elas?
