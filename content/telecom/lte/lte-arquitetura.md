---
id: "lte-arquitetura"
category: "telecom"
course: "lte"
emoji: "📡"
title: "Arquitetura LTE"
summary: "Os nós do EPC, as interfaces S1 e X2 e o caminho de um handover."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Identificar as funções de eNodeB, MME, S-GW e P-GW"
  - "Explicar o papel dos portadores EPS na qualidade de serviço"
  - "Descrever as etapas de um handover entre eNodeBs"
takeaways:
  - "O MME cuida da sinalização; os dados passam pelo S-GW e pelo P-GW"
  - "Cada serviço recebe um portador EPS com uma classe de QoS"
  - "O handover via X2 encaminha pacotes para evitar perda durante a troca"
sources:
  - "3gpp.org — especificações públicas (TS 23.401 e TS 36.300)"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual nó do EPC aloca o endereço IP do terminal e faz a ligação com uma rede de pacotes externa?","hint":"É o ponto de saída do tráfego para a internet ou para a rede corporativa.","choices":["MME","S-GW","P-GW"],"answer":"P-GW","explanation":"O P-GW é o gateway para a PDN externa: aloca o IP, aplica políticas de QoS e cobrança e conecta o tráfego do usuário à internet ou a outra rede."}
---

## Visão geral do EPS

A rede LTE é chamada de EPS (Evolved Packet System) e se divide em duas partes. A E-UTRAN é o acesso de rádio, composta pelas estações-base eNodeB. O EPC é o núcleo de pacotes, formado por MME, S-GW, P-GW, HSS e PCRF. A separação entre plano de controle e plano de usuário é explícita: a sinalização segue um caminho, os dados seguem outro.

O terminal, chamado UE, conversa com o eNodeB pelo rádio. O eNodeB se conecta ao MME pela interface S1-MME, para sinalização, e ao S-GW pela S1-U, para os pacotes do usuário. Entre eNodeBs vizinhos existe a X2, usada para handover e coordenação de interferência. Tudo é IP: não há mais o domínio de circuitos do 3G.

## eNodeB: a estação-base

O eNodeB concentra praticamente todo o protocolo de rádio. Nas camadas inferiores ficam a PHY, responsável pela modulação e codificação, e a MAC, que agenda recursos e controla HARQ. Acima vêm a RLC, com segmentação e retransmissão, a PDCP, com compressão de cabeçalhos e cifragem, e a RRC, que cuida da configuração da conexão e da mobilidade.

Além do rádio, o eNodeB toma decisões que antes eram do controlador: agenda o terminal a cada milissegundo, escolhe a modulação conforme o canal, aplica MIMO e decide se aceita um handover. Também comprime cabeçalhos IP com ROHC, o que economiza banda em VoIP, e mantém medições de qualidade usadas pelo scheduler.

## MME: o cérebro da sinalização

O Mobility Management Entity não transporta dados do usuário. Ele termina a sinalização NAS, autentica o assinante consultando o HSS, aplica a criptografia de sinalização e gerencia a criação, modificação e liberação dos portadores. Também cuida de paging, atualização de tracking area e seleção do S-GW e do P-GW para cada terminal.

Quando o terminal liga, é o MME que conduz o attach: identifica o assinante, verifica se ele pode usar a rede, escolhe os gateways e solicita a criação do portador padrão. Se o terminal está ocioso e chega um pacote, é o MME que dispara o paging para todas as células da tracking area.

## S-GW, P-GW e portadores EPS

O S-GW é a âncora de mobilidade dentro da rede da operadora. Ele encaminha pacotes entre o eNodeB e o P-GW, participa do handover e coleta dados de cobrança. O P-GW é a porta de saída: conecta o terminal a uma PDN, aloca seu endereço IP, aplica regras de QoS e políticas definidas pelo PCRF e encerra o tráfego externo. Em muitas redes os dois são fisicamente colocalizados, mas os papéis lógicos continuam distintos.

O transporte acontece por portadores EPS, que são túneis GTP-U com uma classe de QoS, a QCI. Todo terminal tem um portador padrão, criado no attach e mantido enquanto houver conexão IP. Serviços com requisitos diferentes, como voz e vídeo, podem receber portadores dedicados, com prioridade e taxas garantidas. É esse mecanismo que permite tratar a videoconferência de forma diferente de uma atualização de aplicativo.

## Handover entre eNodeBs

O terminal mede continuamente a potência e a qualidade das células vizinhas (RSRP e RSRQ) e envia relatórios ao eNodeB servidor. Quando um vizinho fica melhor por um tempo, a estação-base de origem decide transferir e envia um pedido pela interface X2. O eNodeB de destino reserva recursos e responde com a configuração de rádio.

A origem então envia ao terminal um comando de reconfiguração apontando para a nova célula. Enquanto o terminal troca de célula, a origem encaminha os pacotes pendentes para o destino, evitando perda. Depois que o terminal se conecta, o destino avisa o MME, que atualiza o caminho no S-GW. Se não existir X2 entre as estações, o handover é feito pelo núcleo, via S1.
