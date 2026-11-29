---
id: "5g-casos-uso"
category: "telecom"
course: "5g"
emoji: "📶"
title: "Casos de uso do 5G"
summary: "Como eMBB, URLLC, mMTC e edge computing se traduzem em aplicações reais."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Distinguir os três cenários de serviço definidos para o IMT-2020"
  - "Relacionar cada cenário a aplicações concretas"
  - "Entender por que edge computing acompanha o 5G"
takeaways:
  - "eMBB prioriza vazão; URLLC prioriza atraso e confiabilidade; mMTC prioriza volume de dispositivos"
  - "A latência de ponta a ponta inclui rádio, transporte, núcleo e aplicação"
  - "Edge computing reduz o caminho dos dados e viabiliza resposta local"
sources:
  - "itu.int — Recomendação ITU-R M.2083 (documento público)"
  - "etsi.org — especificações MEC (documentos públicos)"
exercise: {"type":"quiz","question":"Qual aplicação é o exemplo típico de mMTC?","hint":"Pense em muitos sensores enviando poucos bytes e precisando durar anos com uma bateria.","choices":["Transmissão de vídeo em 8K para um estádio","Sensores de irrigação que enviam uma leitura por dia","Cirurgia robótica controlada remotamente"],"answer":"Sensores de irrigação que enviam uma leitura por dia","explanation":"mMTC trata de milhões de dispositivos de baixo custo e baixo consumo, com pacotes pequenos e tolerância a atraso — o oposto de vídeo em alta vazão ou controle cirúrgico."}
---

## Três famílias de serviço

A ITU-R organizou os cenários do IMT-2020 em três grupos: eMBB, URLLC e mMTC. Cada um estressa uma dimensão diferente da rede, e nenhuma tecnologia atende aos três igualmente bem ao mesmo tempo. O 5G lida com essa diversidade segmentando a rede em fatias com parâmetros próprios, cada uma com vazão, latência e confiabilidade ajustadas ao serviço.

## eMBB: mais banda para o usuário

Enhanced Mobile Broadband é o cenário mais próximo do que o público percebe como 4G melhorado. As metas falam em 20 Gbps de pico no downlink e 100 Mbps de taxa experimentada em condições favoráveis, com capacidade de área na casa de 10 Mbps por metro quadrado. Na prática, isso significa vídeo em 4K e 8K, realidade aumentada, jogos em nuvem e acesso fixo sem fio.

O acesso fixo sem fio (FWA) é um caso comercial forte: a operadora instala uma antena na casa do cliente e entrega banda larga sem passar fibra até a porta. Funciona bem onde a densificação é barata e a demanda é moderada. O limite aparece no consumo: vídeo consome dados de forma contínua, e o custo por bit continua sendo o gargalo econômico.

## URLLC: tempo e confiabilidade

Ultra-Reliable Low-Latency Communication mira 1 ms de latência no rádio e 99,999% de confiabilidade, com mobilidade de até 500 km/h. Para chegar lá, a rede usa slots curtos, transmissões repetidas, pré-empção de tráfego e caminhos redundantes.

Os exemplos incluem robôs industriais sincronizados, veículos autônomos guiados em fábrica, proteção de redes elétricas e controle de máquinas agrícolas. Cirurgia remota aparece bastante em demonstrações, mas exige não só rádio rápido: o cirurgião precisa de vídeo estável, equipamento certificado e redundância de rede. Um atraso de 50 ms na internet pública destrói a experiência, mesmo com o rádio entregando 1 ms.

## mMTC: muitos dispositivos, pouca energia

Massive Machine Type Communication descreve o oposto do vídeo: milhões de dispositivos por quilômetro quadrado, cada um enviando alguns bytes por hora, com bateria prevista para dez anos e custo unitário baixo. Medidores inteligentes, sensores de solo, rastreadores de carga e monitoramento de infraestrutura são os casos clássicos.

Aqui o 5G não está sozinho. NB-IoT e LTE-M já atendem boa parte dessas demandas em redes LTE, e o LoRa ocupa nichos privados. O 5G acrescenta o NR RedCap, uma variante de capacidade reduzida para dispositivos intermediários, como câmeras industriais e wearables que precisam de mais banda que um sensor, mas não de um modem completo.

## Edge computing e a escolha do cenário

De nada adianta um rádio de 1 ms se o dado precisa cruzar o país até um data center. Edge computing, padronizado pelo ETSI como MEC, coloca servidores na borda da rede, muitas vezes dentro da própria central da operadora ou da fábrica. O tráfego local sai por um ponto de breakout próximo, sem voltar ao núcleo central.

Isso reduz latência, economiza transporte e ajuda em privacidade, porque dados sensíveis podem ficar no site. Uma linha de montagem pode rodar visão computacional em um servidor local e usar o 5G apenas como enlace sem fio determinístico. Óculos de realidade aumentada em um aeroporto podem renderizar cenas no servidor da borda, aliviando o processamento no dispositivo.

Com os três cenários e a borda no lugar, a escolha fica mais clara. A pergunta inicial não é "qual a velocidade do 5G?", mas "o que a aplicação exige?". Se o gargalo é volume de dados, o caminho é eMBB com espectro e MIMO. Se o gargalo é atraso ou falha, o caminho é URLLC com redundância e borda. Se o gargalo é quantidade de terminais baratos, o caminho é mMTC e variantes de baixo consumo. Misturar os três no mesmo discurso costuma gerar expectativa errada e projeto caro.
