---
id: "ml-intro"
category: "machine-learning"
course: "fundamentos"
emoji: "🧠"
title: "O que é machine learning"
summary: "A ideia por trás do aprendizado de máquina, seus componentes e quando ele não é a melhor escolha."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Explicar o que muda entre um programa com regras e um modelo que aprende"
  - "Identificar features, labels e o papel de cada parte de um dataset"
  - "Reconhecer situações em que machine learning é exagero ou risco"
takeaways:
  - "ML troca regras escritas à mão por padrões estimados a partir de exemplos"
  - "Feature é a informação de entrada; label é a resposta que queremos prever"
  - "Sem dados representativos e um problema claro, ML costuma piorar a solução"
sources:
  - "scikit-learn.org — BSD-3-Clause"
  - "developers.google.com/machine-learning/crash-course — CC BY 4.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Em um dataset que descreve imóveis para prever o preço, o que é a label?","hint":"É a coluna que o modelo deve aprender a produzir na saída.","choices":["O preço do imóvel","A área em metros quadrados","O bairro do imóvel"],"answer":"O preço do imóvel","explanation":"Área e bairro são features, ou seja, entradas. O preço é a label: o valor-alvo que o modelo tenta estimar."}
---

## Regras escritas à mão vs padrões aprendidos

Em um programa tradicional, quem programa descreve o comportamento: se o assunto contém "promoção" e o remetente é desconhecido, marque como spam. Essa abordagem funciona até a lista de exceções crescer. Cada novo truque dos spammers exige uma nova regra, e o conjunto fica difícil de manter e de testar.

Machine learning inverte a lógica. Em vez de escrever as regras, mostramos exemplos: milhares de mensagens já classificadas como spam ou legítimas. O algoritmo ajusta parâmetros para reproduzir essas respostas e, depois, aplica o que aprendeu a mensagens novas. O programador deixa de descrever o critério e passa a definir o problema, os dados e a forma de medir o acerto.

Dizemos que um programa aprende quando o desempenho em uma tarefa melhora com a experiência — nesse caso, com mais exemplos ou mais iterações de treino. O resultado do treino é um **modelo**: um conjunto de parâmetros que transforma entradas em previsões. Ele não é uma cópia do dataset nem um banco de consultas; é uma generalização estatística do que foi observado.

## Dados, features e labels

Um dataset tabular organiza exemplos em linhas e informações em colunas. Considere imóveis:

| area_m2 | quartos | bairro | preco |
|---------|---------|--------|-------|
| 62 | 2 | Boa Viagem | 350000 |
| 85 | 3 | Casa Forte | 520000 |
| 120 | 4 | Pina | 780000 |

As colunas de entrada são **features** (área, quartos, bairro). A coluna que queremos prever é a **label** (preço). Em código, a convenção é guardar as features em `X` e a label em `y`:

```python
import pandas as pd

dados = pd.DataFrame({
    "area_m2": [62, 85, 120],
    "quartos": [2, 3, 4],
    "preco": [350000, 520000, 780000],
})

X = dados[["area_m2", "quartos"]]
y = dados["preco"]
```

Features podem ser números, categorias, texto, imagens ou áudio. O que importa é que carreguem sinal sobre a label. Se a base tiver poucos exemplos, exemplos enviesados ou labels inconsistentes (duas pessoas rotulando o mesmo caso de formas diferentes), o modelo aprende esse ruído junto com o padrão.

## O que o modelo realmente faz

Treinar significa procurar parâmetros que minimizem o erro nas previsões. No caso do preço, uma reta que combina área e quartos já é um modelo: `preco ≈ a * area + b * quartos + c`. Os valores de `a`, `b` e `c` saem dos dados, não da intuição de quem programa.

Na hora de prever, o modelo recebe uma linha nova, sem a label, e produz uma estimativa. O objetivo não é acertar os exemplos usados no treino, e sim os que ele nunca viu — isso se chama **generalização**. Um modelo que decora o treino costuma falhar justamente nos casos novos, tema da aula de avaliação.

## Quando machine learning não é a resposta

ML é caro: exige dados, infraestrutura, monitoramento e gente capaz de interpretar resultados. Vale evitá-lo quando:

- **A regra é simples e estável.** Calcular imposto ou validar um CPF é código determinístico: mais barato, testável e fácil de explicar.
- **Faltam dados representativos.** Com poucos exemplos ou com um recorte que não cobre a população real, o modelo aprende vieses e os repete com confiança.
- **A explicação é obrigatória.** Em decisões com implicação legal, um modelo caixa-preta pode não ser aceitável; às vezes um modelo simples e auditável resolve.
- **A pergunta é causal.** Um modelo preditivo encontra correlações. Para saber se uma mudança *causa* um efeito, o caminho é experimento controlado, não regressão.
- **O erro custa muito caro.** Se uma falha é irreversível, combine o modelo com revisão humana e limites de atuação.

## Três perguntas antes de começar

1. Que decisão o modelo vai apoiar e o que acontece se ele errar?
2. Quais dados existem hoje e como serão coletados amanhã?
3. Como vamos medir sucesso, e qual patamar justifica colocar o modelo em produção?

Sem respostas claras, o projeto começa pelo algoritmo — e deveria começar pelo problema. Na próxima aula, veremos as três grandes formas de aprender e como reconhecer cada uma pelo tipo de dado disponível.
