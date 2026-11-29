---
id: "lte-intro"
category: "telecom"
course: "lte"
emoji: "📡"
title: "LTE: a base do 4G"
summary: "Arquitetura enxuta, OFDMA e mobilidade: por que o LTE virou a base das redes móveis atuais."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Explicar o que o LTE mudou em relação ao 3G"
  - "Descrever os papéis da E-UTRAN e do EPC"
  - "Entender por que o uplink usa SC-FDMA e não OFDMA"
takeaways:
  - "O LTE é uma rede totalmente IP com arquitetura plana"
  - "OFDMA no downlink e SC-FDMA no uplink equilibram capacidade e consumo"
  - "O handover no LTE é duro, decidido a partir de medições do terminal"
sources:
  - "3gpp.org — especificações públicas (TS 36.300)"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que o LTE usa SC-FDMA no uplink em vez de OFDMA?","hint":"O terminal é alimentado por bateria e o amplificador tem limites.","choices":["Porque reduz a relação pico/média de potência e economiza bateria","Porque permite MIMO massivo","Porque dispensa a estação base"],"answer":"Porque reduz a relação pico/média de potência e economiza bateria","explanation":"O SC-FDMA espalha os símbolos no domínio da frequência e produz um envelope mais constante, o que permite amplificar com menos back-off e gastar menos energia no terminal."}
---

## O que é LTE

LTE significa Long Term Evolution e nasceu no 3GPP Release 8, publicado em 2008, como a evolução do 3G. A mudança central foi abandonar a comutação de circuitos: no LTE tudo é pacote IP, inclusive a voz, que passa a ser tratada como VoIP (VoLTE). O padrão foi projetado para tráfego de dados desde o início, e não adaptado depois.

Comercialmente o LTE é chamado de 4G, embora o cumprimento estrito das metas do IMT-Advanced tenha vindo com o LTE-Advanced, no Release 10. Em 20 MHz de espectro e com MIMO 2x2, o LTE entrega cerca de 100 Mbps no downlink e 50 Mbps no uplink — números que, na prática, variam com a qualidade do rádio, a carga da célula e a categoria do terminal.

## Uma arquitetura plana

A rede de acesso do LTE é a E-UTRAN, formada apenas por estações-base chamadas eNodeB. No 3G existia um controlador intermediário, o RNC; no LTE ele desapareceu, e parte de suas funções foi para o eNodeB e parte para o núcleo. O resultado é uma arquitetura mais plana, com menos saltos e menos atraso.

O núcleo é o EPC (Evolved Packet Core), que concentra mobilidade, autenticação e conexão com redes externas. O eNodeB se conecta ao núcleo por duas interfaces: S1-MME, para sinalização, e S1-U, para os dados do usuário. Entre eNodeBs vizinhos existe a interface X2, usada em handover e coordenação de interferência.

## OFDMA no downlink

No sentido rede para terminal, o LTE usa OFDMA (Orthogonal Frequency Division Multiple Access). A banda é dividida em muitas subportadoras estreitas, espaçadas 15 kHz, e o recurso é alocado em blocos de 180 kHz, com 12 subportadoras, durante intervalos de 1 ms. Cada terminal recebe um conjunto de blocos, e a estação-base escolhe quais blocos usar conforme a qualidade do canal.

Essa granularidade permite agendamento seletivo em frequência: se uma parte da banda está sofrendo desvanecimento, o scheduler evita aqueles blocos e usa os melhores. O OFDMA também combina bem com MIMO, porque cada subportadora pode carregar camadas espaciais diferentes, e com HARQ, que retransmite blocos recebidos com erro.

## SC-FDMA no uplink

No sentido terminal para rede, o LTE usa SC-FDMA (Single Carrier FDMA). A motivação é prática: o terminal é pequeno, alimentado por bateria e tem um amplificador de potência limitado. O OFDMA gera um sinal com picos altos em relação à média, o que obriga o amplificador a operar com folga e desperdiça energia. O SC-FDMA aplica uma transformada antes da modulação, espalhando os símbolos e produzindo um envelope mais constante.

O preço é menor flexibilidade de agendamento e menor eficiência espectral no uplink, mas o ganho em consumo e em alcance compensa. É um exemplo de decisão de engenharia em que o melhor desempenho teórico cede lugar à restrição física do dispositivo.

## Mobilidade e o legado

O LTE usa handover duro: o terminal se desconecta da célula antiga antes de se conectar à nova. O procedimento começa com medições de potência e qualidade dos sinais vizinhos; quando um vizinho fica melhor, o terminal envia um relatório, a estação-base decide e a transferência acontece pela interface X2. Em modo ocioso, o terminal se registra em uma tracking area e é localizado por paging quando chega tráfego.

O LTE continua relevante porque é a âncora do 5G não autônomo, o fallback de cobertura e a base do LTE-M e do NB-IoT. Mesmo em redes 5G, boa parte da sinalização ainda passa por ele. Entender o LTE é entender o chão sobre o qual o 5G foi construído.
