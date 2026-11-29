---
id: "sklearn-intro"
category: "machine-learning"
course: "python-para-dados"
emoji: "⚙️"
title: "Scikit-learn na prática"
summary: "A interface fit e predict, a divisão treino-teste e o primeiro classificador organizado em pipeline."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Usar a interface fit, predict e transform de um estimator"
  - "Dividir os dados com train_test_split de forma estratificada"
  - "Montar um pipeline com pré-processamento e classificador"
takeaways:
  - "Todos os modelos seguem o mesmo contrato, o que permite trocar algoritmos"
  - "Pipeline mantém o pré-processamento dentro do treino e evita vazamento"
  - "O modelo deve ser salvo junto com as etapas de transformação"
sources:
  - "scikit-learn.org/stable — BSD-3-Clause"
  - "pandas.pydata.org/docs — BSD-3-Clause"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Depois de treinar um modelo com fit(X_treino, y_treino), qual método gera previsões para dados novos?","hint":"Ele recebe apenas as features, sem as respostas.","choices":["predict","fit","transform"],"answer":"predict","explanation":"predict aplica o modelo treinado a novas entradas. fit ajusta os parâmetros e transform altera os dados, sem produzir a previsão final."}
---

## Uma interface que se repete

O scikit-learn organiza tudo em torno de poucos métodos. Um **estimator** aprende com `fit(X, y)` e prevê com `predict(X)`. Um **transformer**, que só transforma dados, usa `fit` e `transform` (ou `fit_transform`). Os hiperparâmetros vão no construtor.

```python
from sklearn.linear_model import LogisticRegression

modelo = LogisticRegression(max_iter=500, C=1.0)
modelo.fit(X_treino, y_treino)
previsoes = modelo.predict(X_teste)
```

Como a interface é a mesma, você troca `LogisticRegression` por `RandomForestClassifier` sem reescrever o resto do código. Pipelines, validação cruzada e busca de hiperparâmetros funcionam com qualquer estimator que siga esse contrato.

## Separando treino e teste

A primeira etapa de qualquer experimento é reservar dados que o modelo nunca verá no treino. `train_test_split` embaralha e divide; `stratify=y` mantém a proporção das classes nas duas partes, essencial quando uma delas é rara. `random_state` fixa o sorteio para que o resultado seja reproduzível.

```python
from sklearn.model_selection import train_test_split

X_treino, X_teste, y_treino, y_teste = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
```

Se você medir o desempenho nos mesmos dados do `fit`, o resultado será otimista: o modelo já viu as respostas. O conjunto de teste existe para simular o contato com dados novos.

A divisão deve acontecer **antes** de qualquer transformação que aprenda com os dados, como calcular médias para preencher nulos ou padronizar escalas. Fazer isso depois contamina o teste com informação do treino e produz uma avaliação inflada.

## O primeiro classificador

Com um dataset pronto, o ciclo completo cabe em poucas linhas. O exemplo usa o dataset Iris, que acompanha a biblioteca e não exige download.

```python
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

iris = load_iris()
X, y = iris.data, iris.target

X_treino, X_teste, y_treino, y_teste = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

modelo = LogisticRegression(max_iter=500)
modelo.fit(X_treino, y_treino)

previsoes = modelo.predict(X_teste)
print(accuracy_score(y_teste, previsoes))
print(classification_report(y_teste, previsoes, target_names=iris.target_names))
```

`classification_report` mostra precisão, recall e F1 por classe. Em problemas reais, olhe classe a classe: uma acurácia alta pode esconder uma classe minoritária sendo ignorada.

## Pipeline: pré-processamento junto do modelo

Escalonar colunas antes de treinar é comum, mas precisa ser feito com cuidado: a média e o desvio usados no escalonamento devem vir **só do treino**. Um `Pipeline` encadeia etapas e garante que isso aconteça também dentro da validação cruzada.

```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

modelo = Pipeline([
    ("padronizacao", StandardScaler()),
    ("classificador", LogisticRegression(max_iter=500)),
])

modelo.fit(X_treino, y_treino)
print(modelo.score(X_teste, y_teste))
```

Cada etapa, exceto a última, precisa implementar `transform`. Para dados mistos (números e categorias), `ColumnTransformer` aplica tratamentos diferentes por coluna e depois entrega tudo ao classificador. O pipeline inteiro é salvo e reutilizado como um único objeto.

## Salvando e evoluindo o modelo

Depois de treinar, serialize o pipeline em vez de apenas o classificador: assim o pré-processamento viaja junto.

```python
import joblib

joblib.dump(modelo, "modelo.joblib")
carregado = joblib.load("modelo.joblib")
carregado.predict(X_novo)
```

Anote a versão do scikit-learn e a origem dos dados: um arquivo treinado com outra versão pode emitir avisos ou se comportar de forma diferente. Compare sempre com uma baseline simples, ajuste hiperparâmetros com `GridSearchCV` dentro da validação cruzada e reavalie quando a distribuição dos dados mudar. O primeiro modelo raramente é o final — o processo é iterativo.
