---
id: "algebra-equacoes"
category: "matematica"
course: "algebra"
emoji: "🧮"
title: "Sistemas e funções"
summary: "Sistemas lineares, funções afim e quadrática e a leitura de gráficos."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Resolver sistemas de duas equações lineares"
  - "Identificar coeficientes e comportamento de funções afim e quadrática"
  - "Relacionar gráfico, raízes e vértice"
takeaways:
  - "A solução de um sistema é o ponto em que as duas retas se encontram"
  - "Na função afim, o coeficiente angular mede a taxa de variação"
  - "Na função quadrática, o discriminante decide quantas raízes reais existem"
sources:
  - "OpenStax — CC BY 4.0 (consulta factual)"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Na função f(x) = 2x² - 4x + 1, qual é a coordenada x do vértice?","hint":"O vértice fica em x = -b/(2a).","choices":["x = 1","x = -1","x = 2"],"answer":"x = 1","explanation":"Com a = 2 e b = -4, temos x = -(-4)/(2·2) = 4/4 = 1. O valor da função nesse ponto é f(1) = -1."}
---

## Sistemas lineares

Um sistema linear reúne duas ou mais equações que precisam ser satisfeitas ao mesmo tempo. Com duas incógnitas, cada equação representa uma reta no plano, e a solução é o ponto em que elas se cruzam. Considere:

```text
2x + y = 7
x - y = 2
```

Somando as duas equações, o termo y desaparece: `3x = 9`, logo `x = 3`. Substituindo na segunda, `3 - y = 2`, então `y = 1`. A solução é o par (3, 1), que satisfaz as duas equações simultaneamente.

Nem todo sistema tem solução única. Se as retas são paralelas, não há ponto comum e o sistema é impossível. Se são coincidentes, há infinitas soluções. Em termos algébricos, isso aparece quando a eliminação leva a uma contradição, como `0 = 4`, ou a uma identidade, como `0 = 0`.

## Dois métodos que valem a pena

O método da substituição isola uma incógnita em uma equação e a substitui na outra. É natural quando algum coeficiente é 1 ou -1. No exemplo acima, isolar `y = 7 - 2x` na primeira e substituir na segunda leva a `x - (7 - 2x) = 2`, ou seja, `3x = 9`.

O método da adição soma ou subtrai as equações para eliminar uma incógnita, depois de eventualmente multiplicar uma delas por uma constante. É mais eficiente quando os coeficientes já são simétricos. Para sistemas maiores, a eliminação gaussiana generaliza a ideia e organiza as contas em uma matriz.

## Função afim

A função afim tem a forma `f(x) = ax + b` e produz uma reta. O coeficiente `a` é a taxa de variação: para cada unidade a mais em x, a saída muda `a` unidades. O coeficiente `b` é o valor inicial, o ponto em que a reta cruza o eixo vertical.

Se `a > 0`, a função cresce; se `a < 0`, decresce; se `a = 0`, é constante. Duas retas com o mesmo `a` são paralelas. Duas retas são perpendiculares quando o produto de seus coeficientes angulares é -1.

Um exemplo aplicado: um plano de celular custa 20 reais de mensalidade mais 0,50 por gigabyte. O modelo é `C(x) = 20 + 0,5x`. O custo de 30 GB é 35 reais, e o acréscimo por GB é constante — característica que só a função afim tem.

## Função quadrática

A função quadrática tem a forma `f(x) = ax² + bx + c`, com `a ≠ 0`, e seu gráfico é uma parábola. Se `a > 0`, a concavidade é para cima e existe um mínimo; se `a < 0`, é para baixo e existe um máximo. O vértice fica em:

```text
x_v = -b / (2a)
y_v = f(x_v)
```

As raízes são os pontos em que `f(x) = 0`, e o discriminante `Δ = b² - 4ac` indica quantas existem: duas se Δ > 0, uma se Δ = 0, nenhuma real se Δ < 0. Quando existem, são dadas por `x = (-b ± √Δ) / (2a)`.

Para `f(x) = x² - 4x + 3`, temos Δ = 16 - 12 = 4, raízes `x = 1` e `x = 3`, e vértice em `x = 2`, com `f(2) = -1`. A parábola corta o eixo x em 1 e 3 e atinge o mínimo em (2, -1). O ponto `c = 3` indica onde ela cruza o eixo vertical.

## Lendo gráficos

O gráfico é um resumo visual da função. Os cruzamentos com o eixo x são as raízes; o cruzamento com o eixo y é o valor de `f(0)`, que na quadrática é `c`. O vértice mostra o extremo. A inclinação local mostra a taxa de variação naquele ponto.

Em problemas aplicados, o domínio costuma ter restrições que o gráfico matemático não mostra: tempo não é negativo, quantidade de peças é inteira, a produção tem capacidade máxima. Ignorar essas restrições é uma fonte clássica de resposta absurda, como um tempo negativo ou uma área impossível. A matemática dá o formato; o contexto define o trecho que faz sentido.
