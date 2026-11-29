---
id: "listas-pilhas-filas"
category: "ciencia-da-computacao"
course: "estruturas-de-dados"
emoji: "📚"
title: "Listas, pilhas e filas"
summary: "As diferenças entre arrays e listas ligadas e quando usar as disciplinas LIFO e FIFO."
level: "iniciante"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Comparar arrays e listas ligadas em custo de acesso e inserção"
  - "Implementar pilha e fila com as operações essenciais"
  - "Escolher a estrutura adequada para cada problema"
takeaways:
  - "Array oferece acesso O(1) por índice; lista ligada cresce sem realocar"
  - "Pilha é LIFO; fila é FIFO"
  - "Em Python, use deque para filas e evite pop(0) em listas"
sources:
  - "opendatastructures.org — CC BY 2.5 CA"
  - "docs.python.org/3 — PSF-2.0"
exercise: {"type":"quiz","question":"Qual estrutura combina melhor com a função de desfazer (undo) de um editor?","hint":"A última ação executada deve ser a primeira a ser revertida.","choices":["Pilha","Fila","Árvore binária de busca"],"answer":"Pilha","explanation":"O undo segue a ordem LIFO: a ação mais recente é desfeita antes das anteriores."}
---

## Array e lista ligada: duas formas de guardar sequências

Um **array** reserva um bloco contíguo de memória. Isso permite calcular o endereço de qualquer elemento em tempo constante, então `v[i]` é O(1). Inserir ou remover no meio exige deslocar os elementos seguintes, o que custa O(n). Em compensação, percorrer um array é rápido porque os dados ficam próximos na cache do processador.

Uma **lista ligada** espalha os elementos em nós, cada um com o valor e um ponteiro para o próximo. Não há acesso direto por índice: para chegar ao décimo elemento, é preciso passar pelos nove anteriores, O(n). Por outro lado, inserir ou remover um nó é O(1) quando você já tem a referência para ele, sem deslocar ninguém. O custo é o espaço extra dos ponteiros e a perda de localidade de memória.

Na prática, arrays dinâmicos (como `list` em Python e `Vec` em Rust) dominam a maioria dos casos: crescem sob demanda, têm acesso rápido e são amigáveis à cache. Listas ligadas brilham quando há muitas inserções e remoções no meio de sequências grandes e você já está posicionado no ponto de mudança, como em editores de texto e buffers circulares.

## Pilha: o último a entrar é o primeiro a sair

Uma pilha segue a disciplina **LIFO** (*Last In, First Out*). As operações centrais são `push` (empilhar) e `pop` (desempilhar), ambas O(1). O topo é o único ponto de acesso.

```python
pilha = []
pilha.append("abrir arquivo")
pilha.append("editar texto")
pilha.append("salvar")

ultima = pilha.pop()
print(ultima)  # salvar
print(pilha)   # ['abrir arquivo', 'editar texto']
```

O uso mais intuitivo é o histórico de ações: para desfazer, revertemos a última operação. A pilha de chamadas da própria linguagem é outra aplicação — cada função empilha um quadro com variáveis locais e endereço de retorno. Verificar parênteses balanceados também pede uma pilha: ao encontrar `(`, empilha; ao encontrar `)`, desempilha e confere se havia um par. Se sobrar algo ou faltar par, a expressão é inválida.

Pilhas aparecem ainda na avaliação de expressões pós-fixadas, no percurso em profundidade de grafos e árvores e no famoso botão "voltar" do navegador. Sempre que a ordem de processamento precisa ser a inversa da ordem de chegada, a pilha é candidata.

## Fila: o primeiro a entrar é o primeiro a sair

Uma fila segue **FIFO** (*First In, First Out*). As operações são `enqueue` (entrar no fim) e `dequeue` (sair do início), também O(1) quando bem implementadas. É a estrutura da justiça: quem chegou antes é atendido antes.

```python
from collections import deque

fila = deque(["cliente 1", "cliente 2"])
fila.append("cliente 3")     # entra no fim
proximo = fila.popleft()     # sai do início
print(proximo)               # cliente 1
print(fila)                  # deque(['cliente 2', 'cliente 3'])
```

Em Python, `list.pop(0)` funciona, mas é O(n), porque todos os elementos precisam ser deslocados. `deque` é implementado como uma fila dupla e oferece `popleft` em O(1). Se você escrever um laço que remove o primeiro item de uma lista grande, o custo total será O(n²) sem que isso seja óbvio.

Filas aparecem em atendimento de tickets, buffers de impressão, escalonamento de processos e na busca em largura (BFS) de grafos. A BFS visita os vizinhos em camadas, e a fila garante que os nós descobertos primeiro sejam processados primeiro.

## Deque, fila circular e outras variações

Um **deque** (*double-ended queue*) permite inserir e remover nas duas pontas em O(1). Ele serve tanto como pilha quanto como fila e é a escolha padrão quando o padrão de acesso ainda não está claro.

Uma **fila circular** usa um array fixo com índices de início e fim que dão a volta. É eficiente em sistemas embarcados e em buffers de rede, onde alocar memória a cada operação não é desejável. Quando o buffer enche, é preciso decidir: bloquear o produtor, descartar o item mais antigo ou crescer o array.

Há ainda a **fila de prioridade**, em que cada elemento tem uma prioridade e sai o de maior valor, não o mais antigo. Ela é implementada com heap e sustenta algoritmos como Dijkstra. Apesar do nome, não segue FIFO — é outra abstração, adequada a escalonamentos com urgência.

## Como escolher

Comece pelo padrão de acesso. Precisa buscar por índice? Array. Vai inserir e remover muito nas pontas? Pilha ou fila. Precisa acessar ambos os lados? Deque. Vai buscar por chave? Tabela hash. Precisa manter ordem e buscar intervalos? Árvore balanceada.

Depois, considere o custo escondido. Remover do início de uma lista em Python parece simples, mas é O(n). Inserir no meio de um array em C também. A estrutura certa não é a mais sofisticada: é a que torna as operações frequentes baratas e as raras aceitáveis.

Por fim, meça. Para entradas pequenas, a diferença entre um array e uma lista ligada pode ser irrelevante, e a legibilidade do código vale mais. A análise de complexidade orienta a decisão, mas não substitui um teste com dados realistas.
