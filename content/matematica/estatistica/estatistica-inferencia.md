---
id: "estatistica-inferencia"
category: "matematica"
course: "estatistica"
emoji: "📊"
title: "Inferência e probabilidade"
summary: "Distribuições, amostragem, intervalos de confiança e testes de hipótese sem juridiquês."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Explicar o que uma amostra permite concluir sobre a população"
  - "Interpretar corretamente um intervalo de confiança"
  - "Entender o que um teste de hipótese e um p-valor dizem"
takeaways:
  - "O teorema central do limite sustenta boa parte da inferência"
  - "Um intervalo de 95% fala do método, não da probabilidade do parâmetro"
  - "p-valor baixo é evidência contra a hipótese nula, não prova de causa"
sources:
  - "OpenStax — CC BY 4.0 (consulta factual)"
  - "NIST/SEMATECH e-Handbook — domínio público"
exercise: {"type":"quiz","question":"O que significa um intervalo de confiança de 95% para a média?","hint":"Pense em repetir a amostragem muitas vezes.","choices":["Que 95% dos dados estão dentro do intervalo","Que, em repetições do processo, cerca de 95% dos intervalos assim construídos conteriam a média populacional","Que a hipótese nula é verdadeira em 95% dos casos"],"answer":"Que, em repetições do processo, cerca de 95% dos intervalos assim construídos conteriam a média populacional","explanation":"A confiança é uma propriedade do procedimento: se repetíssemos a amostragem inúmeras vezes, 95% dos intervalos calculados cobririam o parâmetro verdadeiro. Não é a probabilidade de o parâmetro estar dentro deste intervalo específico."}
---

## Da amostra à população

Raramente é possível medir toda uma população. Medimos uma amostra e usamos o resultado para estimar o todo. A média da amostra é uma **estatística**; a média da população é um **parâmetro**. A inferência é a ponte entre as duas, e a qualidade da ponte depende de como a amostra foi escolhida.

Amostragem aleatória é a base. Se a amostra é escolhida por conveniência — os primeiros que responderam, os clientes de uma única loja —, o resultado pode ser sistematicamente diferente do todo. Esse viés não desaparece aumentando a amostra; ele só fica mais preciso no erro.

Há também a dependência entre observações. Medir a mesma pessoa dez vezes não gera dez informações independentes. A inferência clássica supõe independência, e violar essa suposição subestima a incerteza.

## Distribuições e o teorema central do limite

Uma distribuição descreve como os valores se espalham. A **normal** é simétrica em torno da média, e suas áreas são bem conhecidas: cerca de 68% dos valores ficam a um desvio padrão, 95% a dois e 99,7% a três. A **binomial** conta sucessos em tentativas independentes, como caras em dez lançamentos ou defeitos em um lote. A **uniforme** distribui a probabilidade igualmente em um intervalo.

O teorema central do limite é a peça que faz o resto funcionar: a distribuição das médias de amostras tende a uma normal conforme o tamanho da amostra cresce, independentemente da forma da população original. É por isso que conseguimos usar a mesma fórmula de intervalo para dados que não são normais, desde que a amostra seja razoavelmente grande e as observações independentes.

O desvio padrão das médias, chamado erro padrão, é `σ/√n`. Quadruplicar a amostra reduz o erro pela metade — a precisão melhora com a raiz do tamanho, não de forma linear.

## Intervalo de confiança

Um intervalo de confiança combina a estimativa com a incerteza. Para a média, com desvio populacional conhecido:

```text
IC = x̄ ± z · σ/√n
```

Para 95% de confiança, z é aproximadamente 1,96. Se uma amostra de 100 peças tem média 50 g e desvio 4 g, o intervalo fica em 50 ± 0,784 g. Isso não significa que 95% das peças pesam entre esses valores; significa que o procedimento que produziu esse intervalo acerta o parâmetro em 95% das vezes que é aplicado.

Com amostras pequenas e desvio populacional desconhecido, usa-se a distribuição t de Student, que tem caudas mais grossas. A lógica é a mesma: mais incerteza, intervalo mais largo.

## Testes de hipótese

Um teste começa com duas hipóteses. A nula, H0, costuma afirmar ausência de efeito ou igualdade. A alternativa, H1, afirma o que se quer detectar. O teste calcula a probabilidade de observar um resultado tão ou mais extremo que o obtido, supondo H0 verdadeira: esse é o p-valor.

Se o p-valor é menor que o nível de significância α, rejeita-se H0. Com α = 0,05, aceita-se 5% de chance de rejeitar uma hipótese nula verdadeira — o erro tipo I. O erro tipo II é não detectar um efeito que existe; seu complemento é o poder do teste. Amostras pequenas têm pouco poder e podem "não encontrar" diferenças reais.

## O que o teste não diz

O p-valor não mede a probabilidade de H0 ser verdadeira, nem o tamanho do efeito, nem a importância prática. Com amostras gigantes, diferenças irrelevantes ficam significativas. Com amostras pequenas, diferenças importantes passam despercebidas.

Por isso um relatório honesto traz estimativa, intervalo e tamanho de efeito, não apenas "p < 0,05". E, acima de tudo, separa associação de causalidade: um teste aplicado a dados observacionais mostra que duas variáveis caminham juntas, não que uma causa a outra.
