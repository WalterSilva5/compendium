---
id: "eletronica-intro"
category: "engenharia"
course: "eletronica"
emoji: "🔌"
title: "Eletrônica básica"
summary: "Tensão, corrente, lei de Ohm e resistores: o vocabulário mínimo para ler qualquer circuito."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Distinguir tensão, corrente e resistência"
  - "Aplicar a lei de Ohm e a fórmula de potência"
  - "Calcular a associação de resistores em série e em paralelo"
takeaways:
  - "Tensão é diferença de potencial; corrente é fluxo de carga"
  - "V = R·I relaciona as três grandezas básicas"
  - "O resistor que limita a corrente do LED precisa dissipar potência"
sources:
  - "conteúdo autoral do Compendium"
  - "allaboutcircuits.com — material de referência (consulta factual)"
exercise: {"type":"quiz","question":"Um resistor de 220 Ω está submetido a 12 V. Qual é a corrente que o atravessa?","hint":"Use I = V / R e converta para miliampères.","choices":["54,5 mA","18,3 mA","2,64 A"],"answer":"54,5 mA","explanation":"I = 12 / 220 ≈ 0,0545 A, ou 54,5 mA. As outras opções trocam a ordem da divisão ou confundem a unidade."}
---

## Carga, tensão e corrente

Toda matéria tem cargas elétricas. Em um condutor metálico, os elétrons livres podem se deslocar, e esse movimento ordenado é a **corrente elétrica**, medida em ampères (A). Um ampère corresponde a um coulomb de carga passando por segundo. A corrente tem sentido convencional do polo positivo para o negativo, embora os elétrons se movam no sentido oposto.

A **tensão**, medida em volts (V), é a diferença de potencial entre dois pontos: a energia por unidade de carga disponível para mover cargas de um ponto ao outro. Uma pilha de 9 V oferece 9 joules por coulomb. Sem diferença de potencial, não há corrente em um circuito fechado, por mais que existam cargas livres.

A **resistência**, em ohms (Ω), mede a oposição à passagem da corrente. Ela converte energia elétrica em calor, de forma controlada ou indesejada. Todo condutor tem resistência, e é por isso que cabos grossos são usados em correntes altas: menos resistência significa menos aquecimento e menos queda de tensão.

## A lei de Ohm

Para muitos materiais, chamados ôhmicos, a relação entre as três grandezas é linear:

```text
V = R · I
I = V / R
R = V / I
```

Se um resistor de 1 kΩ está sob 5 V, a corrente é 5 mA. Se a corrente de 20 mA passa por 330 Ω, a queda é 6,6 V. A lei de Ohm não é uma lei fundamental da natureza, mas um modelo que descreve bem resistores e fios em condições normais; diodos e transistores têm comportamento não linear e não obedecem a ela diretamente.

## Potência e calor

A potência elétrica indica quanta energia é transferida por segundo, em watts (W). Em um resistor, toda ela vira calor:

```text
P = V · I = I² · R = V² / R
```

Um resistor de 220 Ω com 12 V dissipa 0,65 W. Um resistor comum de 1/4 W (0,25 W) superaqueceria nesse caso; seria necessário um de 1 W ou mais. Dimensionar potência é tão importante quanto acertar o valor em ohms, e é o erro que mais aparece em protótipos que funcionam na bancada e falham depois de alguns minutos.

## Resistores em série e em paralelo

Em série, a corrente é a mesma e as tensões se somam. A resistência equivalente é a soma:

```text
R_eq = R1 + R2 + R3 + ...
```

Em paralelo, a tensão é a mesma e as correntes se dividem. A resistência equivalente é menor que a menor delas:

```text
1/R_eq = 1/R1 + 1/R2 + ...
```

Dois resistores de 1 kΩ em paralelo resultam em 500 Ω. Em série, 2 kΩ. Essa diferença é a base de divisores de tensão e de ajustes de corrente, temas da próxima aula.

## Um circuito prático

Para acender um LED de 2 V e 20 mA a partir de uma fonte de 5 V, o resistor precisa absorver os 3 V restantes:

```text
R = (5 - 2) / 0,020 = 150 Ω
P = 3 · 0,020 = 0,06 W
```

Um resistor de 150 Ω e 1/4 W atende com folga. Inverter a ordem dos componentes não funciona: o LED precisa ser polarizado no sentido correto, e o resistor pode ficar antes ou depois dele, porque a corrente é a mesma em todo o ramo série. Esse circuito mínimo já contém os conceitos que sustentam desde um pisca-pisca até uma fonte chaveada.
