---
id: "ml-avaliacao"
category: "machine-learning"
course: "fundamentos"
emoji: "📏"
title: "Treino, validação e métricas"
summary: "Como separar dados, detectar overfitting e escolher métricas que reflitam o custo real dos erros."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Explicar a diferença entre overfitting e underfitting"
  - "Dividir os dados em treino, validação e teste sem vazamento"
  - "Escolher entre acurácia, precisão, recall e F1 conforme o problema"
takeaways:
  - "O desempenho que importa é em dados não vistos no treino"
  - "O conjunto de teste só deve ser consultado no final"
  - "A métrica certa depende do custo de cada tipo de erro"
sources:
  - "scikit-learn.org/stable/modules/model_evaluation.html — BSD-3-Clause"
  - "developers.google.com/machine-learning/crash-course — CC BY 4.0"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Entre os casos que o modelo marcou como positivos, qual métrica mede a proporção que realmente era positiva?","hint":"Ela olha para a coluna de positivos previstos na matriz de confusão.","choices":["Precisão","Recall","Acurácia"],"answer":"Precisão","explanation":"Precisão é TP / (TP + FP). Recall olha os positivos reais: TP / (TP + FN). Acurácia considera acertos totais e pode enganar em bases desbalanceadas."}
---

## O erro que engana: decorar em vez de generalizar

Um estudante que decora as respostas de provas antigas pode ir bem nelas e travar em uma prova nova. Modelos fazem o mesmo. Quando têm capacidade demais para a quantidade de dados, ajustam-se até ao ruído: um valor atípico, um erro de digitação, uma coincidência da amostra. O erro no treino cai, mas o desempenho em dados novos piora. Isso é **overfitting**.

O oposto é o **underfitting**: o modelo é simples demais e não captura nem o padrão principal. O sintoma clássico do overfitting é uma distância grande entre o desempenho no treino e o desempenho na validação; no underfitting, os dois são ruins.

## Três conjuntos, três papéis

Separar os dados é o que permite detectar esses problemas.

- **Treino**: o modelo ajusta os parâmetros aqui.
- **Validação**: compara modelos e escolhe hiperparâmetros, como a força da regularização.
- **Teste**: usado uma única vez, no final, para estimar o desempenho real.

Proporções comuns são 70/15/15 ou 60/20/20. O conjunto de teste precisa ficar intocado durante as decisões; cada vez que você o consulta para escolher algo, ele deixa de ser uma estimativa honesta. Se houver pouco dado, a validação cruzada substitui o conjunto de validação.

```python
from sklearn.model_selection import train_test_split

X_treino, X_resto, y_treino, y_resto = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)
X_val, X_teste, y_val, y_teste = train_test_split(
    X_resto, y_resto, test_size=0.5, random_state=42, stratify=y_resto
)
```

Em séries temporais, corte por data (passado para treino, futuro para teste), nunca aleatoriamente. Se a mesma pessoa aparece em várias linhas, agrupe por pessoa para evitar que o modelo "reconheça" o indivíduo em vez de aprender o padrão.

## Validação cruzada

Com poucos dados, reservar 20% para validação dói. A **validação cruzada k-fold** divide o treino em `k` partes: treina em `k-1` e valida na restante, repetindo até que cada parte tenha sido validação. O resultado é a média das `k` medições, com o desvio-padrão mostrando a estabilidade.

```python
from sklearn.model_selection import cross_val_score

notas = cross_val_score(modelo, X, y, cv=5, scoring="f1")
print(notas.mean(), notas.std())
```

Para classificação desbalanceada, use `StratifiedKFold`, que mantém a proporção das classes em cada dobra. Validação cruzada custa `k` treinos, mas evita decisões baseadas em uma única divisão sortuda.

## Acurácia, precisão, recall e F1

A matriz de confusão cruza o que o modelo previu com o que era verdade: verdadeiros positivos (TP), falsos positivos (FP), falsos negativos (FN) e verdadeiros negativos (TN). Dela saem as métricas de classificação.

- **Acurácia** = (TP + TN) / total. Simples, mas perigosa com classes desbalanceadas: se 95% dos casos são negativos, prever sempre "negativo" acerta 95%.
- **Precisão** = TP / (TP + FP). Entre os casos que o modelo marcou como positivos, quantos realmente eram. Prioritária quando o falso positivo é caro (bloquear um e-mail legítimo).
- **Recall** = TP / (TP + FN). Entre os positivos reais, quantos foram encontrados. Prioritária quando deixar passar é caro (triagem de doença, fraude).
- **F1** é a média harmônica entre precisão e recall; resume os dois quando nenhum domina.

Há um trade-off: baixar o limiar de decisão aumenta o recall e tende a reduzir a precisão. A escolha depende do custo de cada erro, não de uma métrica universalmente melhor.

## Métricas de regressão e a escolha final

Para prever números, o erro médio absoluto (MAE) é fácil de explicar porque está na mesma unidade da variável. O RMSE penaliza mais os erros grandes, por elevar ao quadrado antes de tirar a raiz. O R² indica quanto da variação foi explicada, mas pode ser negativo em modelos piores que a média.

Sempre compare com uma **baseline** — prever a média, a mediana ou o último valor observado. Um modelo só é útil se superar esse ponto de partida de forma consistente. E registre a métrica escolhida antes de treinar: assim ela guia o desenvolvimento em vez de justificar o resultado depois.
