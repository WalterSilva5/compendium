---
id: "ml-tipos"
category: "machine-learning"
course: "fundamentos"
emoji: "🗂️"
title: "Supervisionado, não supervisionado e reforço"
summary: "As três grandes formas de aprendizado e como reconhecer cada uma pelo tipo de sinal disponível."
level: "iniciante"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Distinguir aprendizado supervisionado, não supervisionado e por reforço"
  - "Diferenciar classificação de regressão com exemplos concretos"
  - "Escolher a abordagem mais adequada ao dado disponível"
takeaways:
  - "O tipo de aprendizado é definido pelo sinal disponível no treino"
  - "Classificação prevê categorias; regressão prevê números"
  - "Sem rótulos, busca-se estrutura; com recompensa, aprende-se por tentativa"
sources:
  - "scikit-learn.org/stable/user_guide.html — BSD-3-Clause"
  - "developers.google.com/machine-learning/crash-course — CC BY 4.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Uma loja quer separar clientes em grupos de comportamento parecido, sem ter categorias definidas de antemão. Qual abordagem faz mais sentido?","hint":"Não existe uma resposta correta por exemplo, apenas o desejo de encontrar estrutura.","choices":["Aprendizado não supervisionado","Aprendizado supervisionado","Aprendizado por reforço"],"answer":"Aprendizado não supervisionado","explanation":"Sem rótulos, o objetivo é descobrir estrutura nos dados. Clustering é o exemplo clássico de aprendizado não supervisionado."}
---

## Três formas de aprender

A diferença entre os tipos de aprendizado está no **sinal disponível durante o treino**. Se cada exemplo vem com a resposta correta, temos aprendizado supervisionado. Se só temos as entradas, buscamos estrutura com aprendizado não supervisionado. Se um agente age e recebe recompensas ao longo do tempo, temos aprendizado por reforço.

| Tipo | O que recebe no treino | Pergunta típica |
|------|------------------------|-----------------|
| Supervisionado | entradas + respostas | "qual é a categoria ou o valor deste caso?" |
| Não supervisionado | apenas entradas | "quais grupos existem nestes dados?" |
| Reforço | recompensa após agir | "qual sequência de ações maximiza o resultado?" |

## Supervisionado: existe uma resposta certa

No supervisionado, o dataset tem pares `(X, y)`. O objetivo é aprender o mapeamento de `X` para `y` e aplicá-lo a casos novos. Há dois subtipos principais.

**Classificação** prevê uma categoria discreta: spam ou não, fraude ou não, qual espécie de flor. **Regressão** prevê um número contínuo: preço, demanda, temperatura, tempo de entrega. O mesmo dataset pode admitir as duas leituras — prever o valor exato de uma compra é regressão; prever se ela será cancelada é classificação.

```python
from sklearn.linear_model import LogisticRegression

modelo = LogisticRegression(max_iter=500)
modelo.fit(X_treino, y_treino)       # aprende com exemplos rotulados
categoria = modelo.predict(X_novo)   # prevê a classe
```

Exemplos práticos: aprovar crédito, triar e-mails, estimar churn, reconhecer dígitos. A qualidade depende de labels confiáveis e de um recorte de treino parecido com o que o modelo verá em produção.

## Não supervisionado: procurando estrutura

Aqui não existe `y`. O algoritmo organiza os dados por similaridade ou comprime a informação. **Clustering** agrupa casos parecidos: clientes com comportamento de compra semelhante, por exemplo. **Redução de dimensionalidade**, como o PCA, resume muitas colunas em poucas, útil para visualizar ou acelerar outro modelo. **Detecção de anomalias** procura pontos fora do padrão, abordagem comum em fraude quando não há histórico rotulado.

```python
from sklearn.cluster import KMeans

modelo = KMeans(n_clusters=4, random_state=42)
modelo.fit(X_clientes)
grupos = modelo.labels_
```

Não há resposta única para "clusters certos": o resultado precisa ser interpretado com o conhecimento do negócio. Um agrupamento pode ser estável e ainda assim inútil.

## Reforço: aprender com consequências

No aprendizado por reforço, um **agente** observa um **estado**, escolhe uma **ação** e recebe uma **recompensa** do ambiente. O objetivo é encontrar uma política que maximize a recompensa acumulada. Não há label dizendo qual era a ação correta; o sinal é a consequência, muitas vezes atrasada.

É o paradigma de jogos, robótica, controle de semáforos e sistemas de recomendação que ajustam a estratégia com o tempo. O agente precisa equilibrar **exploração** (testar ações novas) e **aproveitamento** (repetir o que já funciona). Recompensas mal desenhadas produzem comportamentos indesejados, então o design do sinal é parte central do problema.

## Como escolher na prática

Comece pelo dado que você tem, não pelo algoritmo da moda:

- Há histórico com a resposta correta e o objetivo é prever casos parecidos? **Supervisionado.**
- Não há rótulos, mas você quer agrupar, comprimir ou achar outliers? **Não supervisionado.**
- O problema é uma sequência de decisões com efeito no futuro? **Reforço** (ou bandits, em versões mais simples).
- Há poucos rótulos e muitos dados brutos? **Semissupervisionado** ou autossupervisionado, usando texto e imagem não rotulados para pré-treinar.

Na prática, as fronteiras se misturam: um projeto pode começar com clustering para entender os dados e depois evoluir para um classificador quando os rótulos aparecerem.
