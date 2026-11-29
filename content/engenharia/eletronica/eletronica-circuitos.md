---
id: "eletronica-circuitos"
category: "engenharia"
course: "eletronica"
emoji: "🔌"
title: "Circuitos e semicondutores"
summary: "Divisores de tensão, diodos e transistores: os blocos que transformam componentes em função."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Analisar associações em série e em paralelo"
  - "Projetar um divisor de tensão e reconhecer seu limite"
  - "Entender o funcionamento básico de diodos e transistores"
takeaways:
  - "O divisor de tensão só entrega a tensão calculada se a carga for leve"
  - "O diodo conduz em um sentido e bloqueia no outro"
  - "O transistor permite controlar uma corrente grande com um sinal pequeno"
sources:
  - "conteúdo autoral do Compendium"
  - "allaboutcircuits.com — material de referência (consulta factual)"
exercise: {"type":"quiz","question":"Um divisor tem R1 = 10 kΩ e R2 = 10 kΩ, com 12 V na entrada. Qual é a tensão de saída, sem carga?","hint":"Os dois resistores são iguais, então a tensão se divide pela metade.","choices":["6 V","12 V","0 V"],"answer":"6 V","explanation":"Vout = Vin · R2/(R1+R2) = 12 · 10k/20k = 6 V. Com carga pesada, a saída cai e o cálculo precisa incluir a resistência da carga."}
---

## Série e paralelo na prática

Em um circuito série, existe um único caminho para a corrente. Todos os componentes são atravessados pela mesma corrente, e a tensão da fonte se divide entre eles na proporção das resistências. É o que acontece em uma fita de LEDs antiga: se um queima, o caminho abre e todos apagam.

Em paralelo, cada ramo tem a mesma tensão e correntes independentes. A corrente total é a soma das correntes de cada ramo, e a resistência equivalente é menor que a de qualquer ramo isolado. A instalação elétrica de uma casa é paralela justamente por isso: desligar uma lâmpada não afeta as outras.

Muitos circuitos misturam as duas formas. A estratégia é reduzir por partes: primeiro os paralelos internos, depois as séries, até sobrar um único valor. Quando há fontes múltiplas ou malhas complexas, as leis de Kirchhoff substituem a redução simples.

## Divisor de tensão

O divisor é a aplicação direta da série. Com dois resistores e uma carga leve, a tensão no ponto intermediário é:

```text
Vout = Vin · R2 / (R1 + R2)
```

Se R1 = 10 kΩ e R2 = 4,7 kΩ, com 9 V na entrada, a saída fica em aproximadamente 2,87 V. É uma forma barata de obter uma referência, mas não é uma fonte de alimentação: ao conectar uma carga, ela passa a drenar corrente e aparece em paralelo com R2, alterando a divisão.

A regra prática é que a corrente do divisor seja pelo menos dez vezes maior que a corrente da carga. Se a carga consome mais que isso, a tensão cai e o projeto precisa de um buffer, como um amplificador operacional ou um regulador.

## Diodo: uma via de mão única

O diodo conduz quando está polarizado diretamente, com o ânodo mais positivo que o cátodo, e bloqueia no sentido inverso. Em um diodo de silício, a queda típica em condução fica entre 0,6 V e 0,7 V; em LEDs, entre 1,8 V e 3,3 V conforme a cor. Essa queda é relativamente constante, e não proporcional à corrente como em um resistor.

Esse comportamento permite retificar corrente alternada, proteger entradas contra inversão de polaridade e criar referências. O diodo Zener é projetado para operar na ruptura reversa e mantém uma tensão estável, sendo usado em limitação e regulação simples. A curva corrente-tensão é exponencial, descrita pela equação de Shockley, e por isso pequenos aumentos de tensão provocam grandes aumentos de corrente — daí a necessidade de um resistor limitador.

## Transistor: o controle do fluxo

O transistor é o componente que permitiu amplificar e chavear sinais. No BJT, uma corrente pequena na base controla uma corrente muito maior entre coletor e emissor. Em modo ativo, vale aproximadamente `Ic = β · Ib`, com β tipicamente entre 50 e 300. Em chaveamento, o transistor trabalha saturado, com queda de coletor-emissor baixa, ou cortado, sem corrente.

No MOSFET, o controle é feito por tensão no gate, e não por corrente. Isso reduz o consumo do circuito de comando e permite chavear cargas grandes com eficiência. O parâmetro central é a resistência de condução, Rds(on), que determina o aquecimento. MOSFETs são a escolha usual em fontes chaveadas e acionamento de motores.

```text
BJT como chave:   Vbe ≈ 0,7 V  →  Ib = (Vcontrole - 0,7) / Rb
Corrente de carga: Ic ≈ β · Ib  (limitar pela carga, não pelo β)
```

## Do componente ao circuito

Um divisor fornece a referência, um diodo protege ou retifica, um transistor amplifica ou chaveia. Combinados, esses blocos formam desde uma fonte linear até o estágio de saída de um amplificador. O erro comum é tratar cada componente isoladamente e esquecer as interações: a carga altera o divisor, a corrente de base altera o sinal, o aquecimento altera o ganho.

Por isso a análise começa sempre pelo que o circuito precisa entregar — tensão, corrente, frequência, precisão — e só depois escolhe os componentes. Simular antes de montar economiza componentes e explicação.
