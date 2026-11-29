---
id: "algebra-intro"
category: "matematica"
course: "algebra"
emoji: "🧮"
title: "Álgebra: a linguagem das equações"
summary: "Como usar letras para representar números, resolver equações de primeiro grau e enxergar funções."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Traduzir situações em expressões algébricas"
  - "Resolver equações de primeiro grau com uma incógnita"
  - "Interpretar uma função como relação entre duas grandezas"
takeaways:
  - "Uma letra representa um número que ainda não conhecemos ou que varia"
  - "Resolver uma equação é isolar a incógnita com operações inversas"
  - "Uma função associa cada entrada a uma única saída"
sources:
  - "OpenStax — CC BY 4.0 (consulta factual)"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual é a solução da equação 4x - 7 = 21?","hint":"Some 7 nos dois lados e depois divida por 4.","choices":["x = 7","x = 5","x = 14"],"answer":"x = 7","explanation":"Somando 7 aos dois lados obtemos 4x = 28; dividindo por 4, x = 7. A verificação confirma: 4·7 - 7 = 21."}
---

## A linguagem das expressões

A álgebra começa quando deixamos de escrever apenas números e passamos a usar letras para representar valores desconhecidos ou variáveis. Em `3x + 5`, a letra x é a variável, 3 é o coeficiente e 5 é o termo constante. A expressão não afirma nada sobre o mundo: ela apenas descreve uma operação que pode ser calculada para diferentes valores de x.

Essa generalidade é o que torna a álgebra útil. Em vez de calcular o custo de uma corrida para um trajeto específico, escrevemos `C(x) = 5 + 2x`, em que 5 é a bandeirada e 2 é o preço por quilômetro. A mesma expressão responde a qualquer distância, e a estrutura fica visível: o custo cresce 2 reais por quilômetro, independentemente do ponto de partida.

Simplificar uma expressão é reduzir termos semelhantes e aplicar a propriedade distributiva. `2(x + 3) + 4x` vira `2x + 6 + 4x`, que vira `6x + 6`. Não há mágica: apenas reorganizamos parcelas e fatores preservando o valor.

## Equações de primeiro grau

Uma equação é uma igualdade entre duas expressões, e resolvê-la significa encontrar os valores da incógnita que tornam a igualdade verdadeira. A regra de ouro é simples: toda operação aplicada a um lado precisa ser aplicada ao outro, porque a balança deve continuar equilibrada.

Para resolver `4x - 7 = 21`, somamos 7 nos dois lados, obtendo `4x = 28`, e dividimos por 4, chegando a `x = 7`. A verificação é obrigatória na prática: substituir o valor encontrado e conferir se os dois lados batem. Equações de primeiro grau têm exatamente uma solução quando o coeficiente da incógnita é diferente de zero.

Alguns casos exigem cuidado. Se a incógnita aparece nos dois lados, como em `3x + 2 = x + 10`, subtraímos `x` dos dois lados e depois isolamos o resto. Se a equação se reduz a algo como `0 = 5`, não há solução; se se reduz a `0 = 0`, qualquer valor serve, e a equação é uma identidade.

## Funções

Uma função é uma regra que associa cada entrada a exatamente uma saída. Escrevemos `f(x) = 2x + 3`: para x = 1, a saída é 5; para x = 4, é 11. O conjunto de entradas permitidas é o domínio, e o conjunto de saídas possíveis é a imagem. Dizer "exatamente uma saída" é o que diferencia uma função de uma relação qualquer.

O gráfico de uma função é o conjunto de pares (x, f(x)) no plano cartesiano. Na função afim `f(x) = ax + b`, o gráfico é uma reta: `a` é a inclinação, que indica quanto a saída muda por unidade de entrada, e `b` é o ponto em que a reta cruza o eixo vertical. Uma inclinação positiva indica crescimento; negativa, decrescimento.

Funções aparecem o tempo todo disfarçadas. A temperatura em função da hora, a distância em função do tempo, o imposto em função da renda. Reconhecer o padrão permite prever valores que não foram medidos e comparar comportamentos.

## Do enunciado ao modelo

O passo mais difícil costuma ser a tradução. "Um estacionamento cobra 8 reais pela primeira hora e 3 reais por hora adicional" vira uma função definida por partes, porque a regra muda depois da primeira hora. Já "o dobro de um número mais cinco é igual a dezessete" vira `2x + 5 = 17`, cuja solução é 6.

Vale sempre nomear as grandezas antes de escrever a equação: o que é x, em que unidade, o que a expressão representa. Erros de álgebra são raros quando o modelo está claro; erros de modelo são frequentes quando a pressa toma o lugar da leitura. A álgebra não substitui a interpretação, ela organiza a interpretação.
