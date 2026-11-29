---
id: "big-o"
category: "ciencia-da-computacao"
course: "estruturas-de-dados"
emoji: "🧮"
title: "Complexidade e Big-O"
summary: "Como comparar algoritmos pelo crescimento do tempo e do espaço, sem depender da máquina."
level: "iniciante"
minutes: 11
order: 1
symbol: ""
objectives:
  - "Interpretar notações O(1), O(n), O(log n) e O(n²)"
  - "Distinguir melhor caso, caso médio e pior caso"
  - "Estimar a complexidade de um trecho de código"
takeaways:
  - "Big-O descreve como o custo cresce quando a entrada aumenta"
  - "Constantes e termos menores são descartados na análise assintótica"
  - "Pior caso é o que costuma importar para garantir desempenho"
sources:
  - "opendatastructures.org — CC BY 2.5 CA"
  - "MIT OpenCourseWare 6.006 — CC BY-NC-SA 4.0"
exercise: {"type":"quiz","question":"Qual é a complexidade de tempo da busca binária em um array ordenado?","hint":"A cada passo, o espaço de busca é dividido pela metade.","choices":["O(log n)","O(n)","O(n²)"],"answer":"O(log n)","explanation":"Cada comparação elimina metade dos elementos restantes, então o número de passos cresce com o logaritmo de n."}
---

## Por que medir o crescimento

Cronometrar um programa em segundos não diz muita coisa: depende do processador, da memória, do sistema operacional e da linguagem. A análise de complexidade troca o relógio por uma pergunta mais estável: quando o tamanho da entrada dobra, quanto o trabalho cresce?

A notação **Big-O** descreve um limite superior para o crescimento. Dizemos que um algoritmo é O(n) quando o número de operações cresce, no máximo, proporcionalmente a n. Não importa se são 2n ou 5n passos, nem se cada passo leva 1 ou 10 nanossegundos: a forma da curva é o que interessa.

| Notação | Nome | Exemplo típico |
| --- | --- | --- |
| O(1) | constante | acesso a `v[i]` |
| O(log n) | logarítmica | busca binária |
| O(n) | linear | percorrer uma lista |
| O(n log n) | quase linear | ordenação eficiente |
| O(n²) | quadrática | dois loops aninhados |
| O(2ⁿ) | exponencial | subconjuntos por força bruta |

Essa tabela é um mapa, não uma sentença: para n pequeno, um algoritmo O(n²) bem implementado pode vencer um O(n log n) com constantes altas. A vantagem do Big-O aparece quando n cresce.

## As classes mais comuns

**O(1)** significa tempo constante: o custo não muda com o tamanho da entrada. Acessar um índice de array, inserir no início de uma lista encadeada com ponteiro para o nó anterior e consultar uma chave em uma tabela hash (na média) são exemplos.

**O(log n)** aparece quando cada passo descarta uma fração constante dos dados. A busca binária é o caso clássico: em um array ordenado, comparar com o elemento do meio elimina metade. Para 1 milhão de elementos, são cerca de 20 comparações. O log cresce devagar, e é por isso que estruturas balanceadas são tão valiosas.

**O(n)** é o custo de olhar cada elemento uma vez. Somar uma lista, encontrar o maior valor, copiar um array. Se a entrada dobra, o trabalho dobra.

**O(n²)** surge com dois loops aninhados sobre a mesma entrada: para cada elemento, percorrer todos os outros. Comparar todos os pares, ordenar por seleção e verificar duplicatas com força bruta caem nessa classe. Para n = 10.000, são 100 milhões de operações — inviável em muitos contextos.

**O(n log n)** é o padrão de algoritmos de ordenação eficientes, como mergesort e heapsort, e de várias operações sobre árvores balanceadas.

## Código e contagem de operações

Considere uma busca linear:

```python
def busca_linear(lista, alvo):
    for item in lista:
        if item == alvo:
            return True
    return False
```

No pior caso, o laço executa n vezes; cada iteração faz um número constante de operações. Logo, O(n). Se o elemento está na primeira posição, o custo é O(1) — esse é o melhor caso.

Agora dois loops aninhados:

```python
def tem_duplicata(lista):
    for i in range(len(lista)):
        for j in range(i + 1, len(lista)):
            if lista[i] == lista[j]:
                return True
    return False
```

O laço interno roda aproximadamente n/2 vezes para cada i, somando n(n−1)/2 comparações. Descartando o fator 1/2 e os termos de menor grau, fica O(n²). Uma alternativa com conjunto hash resolve em O(n) na média, ao custo de memória extra.

Para estimar, siga três passos: identifique a variável que representa o tamanho da entrada; conte quantas vezes cada parte é executada em função dela; e fique com o termo de maior crescimento, ignorando constantes. Loops sequenciais somam; loops aninhados multiplicam; dividir o problema pela metade a cada passo sugere logaritmo.

## Melhor, médio e pior caso

O mesmo algoritmo pode ter custos diferentes conforme a entrada. Na busca linear, o melhor caso é O(1), o pior é O(n) e o caso médio também é O(n). Na ordenação por quicksort, o caso médio é O(n log n), mas o pior caso é O(n²) quando o pivô escolhido é sempre o menor ou o maior elemento. Já o mergesort é O(n log n) em todos os casos, ao preço de usar memória auxiliar.

Quando alguém diz "esse algoritmo é O(n log n)", normalmente está falando do pior caso, porque é ele que garante o comportamento sob entradas adversas. Em sistemas com prazos rígidos, o pior caso é o que define se a resposta chega a tempo. O caso médio é útil para análise prática, mas depende de suposições sobre a distribuição das entradas.

Também existe a complexidade de **espaço**: quanto de memória extra o algoritmo consome. A busca binária iterativa é O(1) em espaço; a recursiva é O(log n) por causa da pilha de chamadas. Um algoritmo O(n) de tempo pode ser O(n) de espaço se criar uma cópia da entrada.

## Big-O não é tudo

Constantes importam. Percorrer um array contíguo é muito mais rápido do que percorrer uma lista encadeada, ainda que ambos sejam O(n), porque o processador aproveita a cache. Da mesma forma, uma tabela hash tem O(1) médio, mas pode degradar para O(n) com muitas colisões.

A análise assintótica também pressupõe que n pode crescer. Em entradas pequenas, a diferença entre O(n²) e O(n log n) pode ser irrelevante. O raciocínio certo é: entenda a ordem de grandeza do seu problema hoje e no futuro, escolha a estrutura adequada e só depois otimize com medições reais.
