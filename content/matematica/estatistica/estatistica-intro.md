---
id: "estatistica-intro"
category: "matematica"
course: "estatistica"
emoji: "📊"
title: "Estatística descritiva"
summary: "Como resumir um conjunto de dados com medidas de centro, dispersão e histogramas."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Calcular média, mediana e moda"
  - "Interpretar desvio padrão e amplitude"
  - "Ler a forma de um histograma"
takeaways:
  - "Média, mediana e moda resumem o centro de formas diferentes"
  - "A mediana resiste a valores extremos; a média não"
  - "Dispersão mostra o quanto os dados se afastam do centro"
sources:
  - "OpenStax — CC BY 4.0 (consulta factual)"
  - "NIST/SEMATECH e-Handbook — domínio público"
exercise: {"type":"quiz","question":"No conjunto 2, 3, 3, 9, qual medida representa melhor o valor típico?","hint":"Um único valor muito alto puxa a média para cima.","choices":["A média, 4,25","A mediana, 3","A moda, 9"],"answer":"A mediana, 3","explanation":"O valor 9 é muito maior que os demais e infla a média. A mediana, que é o valor central, fica em 3 e representa melhor o conjunto."}
---

## Por que resumir dados

Uma lista com mil números não comunica nada. A estatística descritiva condensa essa lista em poucas medidas que preservam o que importa: onde os valores se concentram, o quanto variam e que forma têm. O resumo é sempre uma perda de informação, mas uma perda escolhida — e escolher bem depende da pergunta.

Se o objetivo é comparar o gasto médio de duas lojas, a média faz sentido. Se o objetivo é descrever o salário típico de uma população com bilionários, a mediana é mais honesta. Não existe medida universalmente melhor; existe medida adequada ao que se quer mostrar.

## Média, mediana e moda

A **média** soma todos os valores e divide pela quantidade. No conjunto 2, 4, 4, 6, 9, a soma é 25 e a média é 5. É a medida que usa toda a informação, mas é sensível a valores extremos: trocar o 9 por 900 eleva a média para 183,2 sem que nenhum valor típico tenha mudado.

A **mediana** é o valor central quando os dados estão ordenados. Com cinco valores, é o terceiro: 4. Com uma quantidade par, é a média dos dois centrais. Como depende apenas da posição, resiste a extremos e é a escolha natural para distribuições assimétricas, como renda ou tempo de espera.

A **moda** é o valor mais frequente. No conjunto, é 4, que aparece duas vezes. A moda é útil para dados categóricos, em que média e mediana não fazem sentido: a cor mais vendida, o bairro mais citado, o produto mais escolhido. Um conjunto pode ter mais de uma moda ou nenhuma.

## Dispersão

Duas turmas podem ter a mesma média e histórias completamente diferentes. Uma tem notas 48, 49, 50, 51 e 52; a outra, 10, 30, 50, 70 e 90. A média é 50 nos dois casos, mas a segunda turma é muito mais heterogênea. Resumir só pelo centro esconde isso.

A **amplitude** é a diferença entre o maior e o menor valor: simples, mas frágil, porque depende de dois pontos. A **variância** calcula a média dos quadrados dos desvios em relação à média. Na amostra, divide-se por n - 1 para corrigir o viés de estimar a média a partir dos próprios dados. O **desvio padrão** é a raiz da variância e volta à unidade original, o que o torna mais interpretável.

Para 2, 4, 4, 6, 9, os desvios em relação a 5 são -3, -1, -1, 1 e 4. A soma dos quadrados é 28; dividindo por 4, a variância amostral é 7 e o desvio padrão é aproximadamente 2,65. Dizer que a média é 5 com desvio 2,65 dá uma ideia melhor do conjunto do que a média sozinha.

## Histogramas

O histograma agrupa os dados em faixas e desenha uma barra com a frequência de cada faixa. Diferente de um gráfico de barras comum, as faixas são intervalos numéricos contínuos e, em geral, têm a mesma largura. A escolha da largura muda a aparência: faixas estreitas demais mostram ruído; largas demais escondem detalhes.

A forma do histograma informa muito. Uma distribuição simétrica tem média e mediana próximas. Uma cauda longa à direita, típica de renda, puxa a média para cima e deixa a mediana atrás. Dois picos sugerem populações misturadas, como turnos diferentes na mesma fábrica.

## O resumo mínimo

Antes de qualquer modelo, vale responder a três perguntas: qual é o centro, qual é a dispersão e qual é a forma. Média e desvio padrão funcionam bem para dados aproximadamente simétricos; mediana e intervalo interquartil são melhores quando há assimetria ou valores extremos. Um gráfico simples, como histograma ou boxplot, costuma revelar o que a tabela esconde.
