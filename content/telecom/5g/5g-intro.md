---
id: "5g-intro"
category: "telecom"
course: "5g"
emoji: "📶"
title: "5G: a nova geração"
summary: "O que muda com o 5G em bandas, latência e densidade de dispositivos."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Situar o 5G como evolução do LTE dentro do 3GPP"
  - "Diferenciar faixas baixas, médias e ondas milimétricas"
  - "Explicar latência, densidade e capacidade frente ao 4G"
takeaways:
  - "O 5G NR usa largura de canal e espaçamento de subportadoras flexíveis"
  - "Faixa baixa dá cobertura; faixa média dá equilíbrio; ondas milimétricas dão capacidade local"
  - "Latência baixa e densidade alta dependem de arquitetura e densificação, não só de espectro"
sources:
  - "3gpp.org — especificações públicas (TS 38.300)"
  - "itu.int — Recomendação ITU-R M.2083 (documento público)"
exercise: {"type":"quiz","question":"Qual faixa oferece maior capacidade por célula, mas sofre com bloqueios de paredes e obstáculos?","hint":"Pense na faixa acima de 24 GHz.","choices":["700 MHz","3,5 GHz","ondas milimétricas (FR2)"],"answer":"ondas milimétricas (FR2)","explanation":"A faixa FR2 tem centenas de megahertz contínuos, o que permite velocidades altas, mas o sinal é absorvido por obstáculos e exige células pequenas e densas."}
---

## De onde vem o 5G

O 5G é a quinta geração de acesso móvel padronizada pelo 3GPP, o mesmo fórum responsável pelo LTE. A primeira versão completa do 5G NR (New Radio) apareceu no Release 15, em 2018, e o padrão segue evoluindo em releases que acrescentam recursos para indústria, satélites e eficiência energética. A mudança não é só de velocidade: o desenho foi feito para atender três perfis distintos — banda larga móvel, comunicação ultraconfiável de baixa latência e conexão massiva de dispositivos.

Há também flexibilidade de implantação. No modo não autônomo (NSA), o terminal usa uma portadora LTE como âncora de controle e o NR apenas para tráfego. No modo autônomo (SA), o núcleo é o 5GC e o terminal se conecta diretamente ao NR. As duas opções convivem nas redes, e a escolha depende do espectro, do parque de aparelhos e do estágio de maturação da operadora.

## Bandas: cobertura e capacidade em extremos opostos

O 5G NR trabalha em duas grandes faixas. A FR1 vai de 410 MHz a 7,125 GHz e concentra as implantações comerciais. A FR2 cobre de 24,25 GHz a 52,6 GHz, a chamada faixa de ondas milimétricas. Cada região impõe um compromisso diferente entre alcance e capacidade.

Abaixo de 1 GHz, as ondas atravessam paredes e alcançam distâncias maiores, mas há pouco espectro disponível: a célula cobre muito e entrega relativamente pouco. Na faixa de 3,5 GHz, o equilíbrio é melhor — boa capacidade com alcance razoável —, e por isso ela virou a base da maioria das redes. Já as ondas milimétricas oferecem centenas de megahertz contínuos e velocidades altíssimas, mas sofrem com bloqueios: uma parede, um vidro metalizado ou até a mão do usuário derrubam o sinal. Por isso pedem células pequenas e densas.

Uma terceira variável é a numerologia. No LTE, o espaçamento entre subportadoras é fixo em 15 kHz. No 5G NR, a rede escolhe entre 15, 30, 60 e 120 kHz conforme a faixa e o serviço. Espaçamentos maiores encurtam o símbolo no tempo, reduzem a duração do slot e ajudam em cenários de mobilidade ou de frequências altas. Essa flexibilidade é uma das razões pelas quais o mesmo padrão atende desde um medidor de água até um veículo conectado.

## Latência, densidade e capacidade

A meta do 5G para latência no plano de usuário é de 1 ms em condições ideais de rádio, contra dezenas de milissegundos no LTE. O número que o usuário percebe inclui transporte, núcleo e servidor, mas a redução no rádio já viabiliza controle remoto e automação industrial.

A densidade também muda de escala: o alvo é um milhão de dispositivos por quilômetro quadrado, dez vezes o LTE. Isso exige sinalização enxuta, economia de energia no terminal e acesso aleatório mais eficiente. Para capacidade entram MIMO massivo, com dezenas de elementos de antena, formação de feixe e network slicing, que reserva recursos lógicos por tipo de serviço.

## O que muda na prática em relação ao 4G

| Aspecto | LTE | 5G NR |
|---|---|---|
| Largura de canal | até 20 MHz | até 100 MHz (FR1) e 400 MHz (FR2) |
| Espaçamento de subportadoras | 15 kHz | 15 a 120 kHz |
| Latência alvo no rádio | dezenas de ms | 1 ms (URLLC) |
| Densidade | ~100 mil dispositivos/km² | ~1 milhão/km² |

A tabela resume o discurso de marketing, mas a operação real é mais cinzenta: uma rede NSA compartilha o núcleo com o LTE e entrega ganhos menores. Além disso, o 5G consome mais energia e exige fibra até as células, o que encarece a densificação.

## O que o 5G não resolve

Cobertura indoor continua sendo um desafio, sobretudo nas faixas altas. Espectro é caro e escasso, e a promessa de latência mínima só vale dentro de um domínio controlado. Entender essas limitações evita tratar o 5G como solução universal e ajuda a escolher onde ele realmente compensa.
