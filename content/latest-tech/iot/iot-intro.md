---
id: "iot-intro"
category: "latest-tech"
course: "iot"
emoji: "📟"
title: "IoT: coisas conectadas"
summary: "Como sensores, gateways, MQTT e processamento na borda transformam medições em decisões."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Descrever o ciclo medir, transmitir, analisar e agir"
  - "Explicar o papel de sensores, atuadores e gateways na arquitetura"
  - "Entender tópicos, QoS e processamento na borda"
takeaways:
  - "IoT só gera valor quando o dado muda uma decisão"
  - "MQTT desacopla quem publica de quem assina por meio de tópicos"
  - "Edge reduz latência e banda, mas aumenta a complexidade de operação"
sources:
  - "mosquitto.org (referência) — material autoral"
  - "docs.aws.amazon.com/iot (referência) — material autoral"
exercise: {"type":"quiz","question":"Qual nível de QoS do MQTT garante entrega exatamente uma vez?","hint":"É o nível mais alto, com um handshake em quatro passos.","choices":["QoS 0","QoS 1","QoS 2"],"answer":"QoS 2","explanation":"QoS 0 é no máximo uma vez, QoS 1 é pelo menos uma vez e QoS 2 evita duplicatas com um handshake em quatro passos."}
---

## Do sensor à decisão

IoT (Internet of Things) é a ideia de conectar objetos físicos à rede para que eles produzam dados e possam ser controlados. Uma geladeira que avisa quando a porta ficou aberta, um medidor que lê o consumo de água a cada minuto, uma fábrica que detecta vibração anormal em um motor: todos são sistemas que combinam sensor, conectividade, processamento e ação.

O valor não está no sensor isolado, mas no ciclo: medir, transmitir, analisar e agir. Se o dado chega e ninguém usa, é telemetria decorativa. Um projeto de IoT começa pela pergunta "que decisão esse dado muda?" e só depois escolhe o hardware.

## Sensores e atuadores

Sensores convertem uma grandeza física em sinal elétrico: temperatura, umidade, pressão, luz, movimento, corrente. Muitos microcontroladores só leem tensão analógica, então o sinal passa por um conversor analógico-digital (ADC). A leitura bruta precisa ser calibrada e convertida para a unidade real.

Atuadores fazem o caminho inverso: relé que liga uma bomba, motor que abre uma válvula, servo que move uma peça. Em sistemas industriais, é comum haver isolamento elétrico entre a lógica de baixa tensão e a carga, para proteger o circuito e as pessoas.

Nem todo sensor é preciso o tempo todo. Deriva (drift), ruído e condições ambientais afetam a leitura. Um projeto sério define faixa de operação, frequência de calibração e o que fazer quando o sensor falha — porque ele vai falhar.

## A arquitetura em camadas

Uma arquitetura típica tem quatro camadas:

1. **Dispositivo**: microcontrolador, sensor, firmware e comunicação de curto alcance (BLE, Zigbee, LoRaWAN) ou direta (Wi-Fi, celular).
2. **Gateway**: concentra dispositivos, traduz protocolos e aplica regras locais. Útil quando os sensores não falam IP ou têm pouca energia.
3. **Plataforma**: recebe, armazena e processa os dados; gerencia dispositivos e usuários.
4. **Aplicação**: dashboards, alertas e integrações com outros sistemas.

A escolha do protocolo segue o contexto. Wi-Fi é comum em casa, mas consome energia; LoRaWAN alcança quilômetros com pouca banda; BLE é prático para configuração e wearables. Não existe "melhor protocolo", existe o que cabe em alcance, consumo, custo e volume de dados.

## MQTT em cinco minutos

MQTT é um protocolo de publicação e assinatura pensado para redes instáveis e dispositivos limitados. Um **broker** centraliza as mensagens; dispositivos publicam em **tópicos** e assinam os tópicos que lhes interessam.

```text
publica:  sensores/forno/temperatura  ->  "180.5"
assina:   sensores/forno/+            (um nível)
assina:   sensores/#                  (todos os níveis abaixo)
```

O publicador não conhece os assinantes. Isso desacopla o sistema: um novo dashboard pode assinar o mesmo tópico sem alterar o sensor. O protocolo tem três níveis de **QoS**: 0 (no máximo uma vez), 1 (pelo menos uma vez) e 2 (exatamente uma vez). QoS maior aumenta a garantia e o custo.

Há recursos úteis para o mundo físico: mensagem retida (o broker guarda a última leitura para quem chegar depois) e last will (o broker avisa se o dispositivo sumir). Com TLS e autenticação, o mesmo modelo serve para dados sensíveis.

## Edge: processar perto do dado

Nem tudo precisa subir para a nuvem. Processar na borda (edge) reduz latência, economiza banda e permite operar offline. Um controlador de semáforo não pode esperar 200 ms de ida e volta para decidir se abre o sinal.

Edge também ajuda na privacidade: uma câmera pode detectar a presença de uma pessoa e enviar só o evento, em vez do vídeo inteiro. O trade-off é complexidade: atualizar, monitorar e proteger milhares de dispositivos na borda é mais difícil do que cuidar de um servidor central.

A regra prática é dividir: decisões que exigem resposta imediata ficam locais; análises históricas e coordenação entre sites ficam na nuvem. O dado bruto pode ser descartado depois de gerar o evento, dependendo da necessidade e da regulação.
