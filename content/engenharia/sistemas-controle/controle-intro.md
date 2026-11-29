---
id: "controle-intro"
category: "engenharia"
course: "sistemas-controle"
emoji: "🎛️"
title: "Sistemas de controle"
summary: "Malha aberta, malha fechada e o que a resposta ao degrau revela sobre um sistema."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Diferenciar sistemas de malha aberta e fechada"
  - "Explicar o papel da realimentação no controle"
  - "Interpretar tempo de subida, sobressinal e erro em regime"
takeaways:
  - "Controlar é agir para que uma saída siga uma referência"
  - "A realimentação compara o medido com o desejado e corrige o erro"
  - "A resposta ao degrau mostra velocidade, estabilidade e precisão do sistema"
sources:
  - "MIT OpenCourseWare — CC BY-NC-SA 4.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Em um sistema de malha fechada, o controlador decide a ação a partir de quê?","hint":"A palavra-chave é realimentação.","choices":["Apenas do valor desejado","Da diferença entre o valor desejado e o valor medido","Apenas do tempo decorrido"],"answer":"Da diferença entre o valor desejado e o valor medido","explanation":"Na malha fechada o sensor mede a saída, o comparador calcula o erro em relação à referência e o controlador age sobre esse erro."}
---

## O que é controlar

Controlar é manter uma grandeza física em um valor desejado, ou fazê-la seguir uma trajetória, apesar de perturbações. Um forno precisa manter 180 °C mesmo quando alguém abre a porta; um drone precisa ficar na altura pedida apesar do vento; um motor precisa girar na rotação comandada apesar da carga.

Todo sistema de controle tem quatro elementos básicos: uma **referência**, que é o valor desejado; um **sensor**, que mede a saída; um **controlador**, que calcula a ação; e um **atuador**, que modifica o processo. O processo é a parte do mundo que queremos governar. Entre esses elementos circulam sinais, e é o caminho deles que define a topologia do sistema.

## Malha aberta

Na malha aberta, o controlador age sem saber o que aconteceu na saída. Um forno com timer liga a resistência por vinte minutos e desliga: se a massa estava maior, o bolo passa do ponto; se a porta ficou aberta, falta calor. Não há correção, porque não há medição.

A vantagem é a simplicidade e o custo. A desvantagem é a sensibilidade a perturbações e a variações do próprio processo. Malha aberta faz sentido quando o ambiente é previsível ou quando a medição é cara demais, como em alguns processos de dosagem.

## Malha fechada e realimentação

Na malha fechada, o sensor mede a saída e o comparador calcula o erro:

```text
erro = referência - saída medida
ação = controlador(erro)
```

O controlador age para reduzir esse erro, e o ciclo se repete continuamente. Se a porta do forno abre e a temperatura cai, o erro cresce, a resistência recebe mais potência e a temperatura volta. A realimentação troca informação por robustez: o sistema passa a se corrigir sozinho.

O preço aparece na dinâmica. Se o controlador for agressivo demais, ele pode oscilar; se for lento, demora a corrigir. Também existe o risco de instabilidade quando há atraso entre a ação e a medição — o controlador reage a uma informação velha e pode amplificar o desvio em vez de reduzi-lo.

## A resposta ao degrau

O teste mais comum é aplicar um degrau na referência: pedir que a saída passe de 0 para 1 e observar o que acontece. Quatro números resumem o comportamento. O **tempo de subida** mede a velocidade, normalmente de 10% a 90% do valor final. O **sobressinal** é o quanto a saída passa do alvo, em percentual. O **tempo de acomodação** indica quando a saída entra e permanece dentro de uma faixa de tolerância, tipicamente 2% ou 5%. O **erro em regime** é a diferença que sobra depois que tudo se estabiliza.

Um sistema de primeira ordem, sem atraso, tem resposta exponencial. Para a função de transferência `G(s) = 1/(τs + 1)`, a constante de tempo τ define tudo: em t = τ a saída atinge 63,2% do valor final; em 3τ, cerca de 95%; em 5τ, praticamente 99%. O tempo de subida de 10% a 90% fica em torno de 2,2τ.

```python
import numpy as np

tau = 2.0
t = np.linspace(0, 10, 500)
y = 1 - np.exp(-t / tau)   # degrau unitário na entrada
```

## Por que isso importa

Olhar a curva de resposta evita discussão abstrata. Se o requisito é "não passar de 10% de sobressinal", a curva mostra se o ganho está alto demais. Se o requisito é "estabilizar em dois segundos", ela mostra se o sistema é rápido o bastante. A partir daí o projeto deixa de ser tentativa e erro e passa a ter alvo mensurável.
