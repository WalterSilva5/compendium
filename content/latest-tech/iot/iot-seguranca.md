---
id: "iot-seguranca"
category: "latest-tech"
course: "iot"
emoji: "🔐"
title: "Segurança em IoT"
summary: "Como proteger dispositivos IoT com credenciais únicas, atualizações assinadas e segmentação de rede."
level: "intermediário"
minutes: 9
order: 2
symbol: ""
objectives:
  - "Mapear a superfície de ataque de um dispositivo conectado"
  - "Aplicar credenciais únicas, atualização assinada e menor privilégio"
  - "Segmentar a rede e planejar o descomissionamento"
takeaways:
  - "Credencial padrão de fábrica é convite para botnet"
  - "Atualização sem assinatura e sem rollback pode inutilizar a frota"
  - "Segmentar a rede limita o movimento lateral após um comprometimento"
sources:
  - "OWASP IoT Top 10 (referência) — CC BY-SA 4.0, texto autoral"
  - "NIST Cybersecurity Framework (referência) — material autoral"
exercise: {"type":"quiz","question":"Qual prática reduz o risco de os dispositivos entrarem em uma botnet?","hint":"Botnets costumam explorar credenciais fracas e serviços expostos.","choices":["Manter a senha padrão para facilitar o suporte.","Usar credenciais únicas por dispositivo e fechar serviços expostos.","Desligar as atualizações automáticas para evitar mudanças."],"answer":"Usar credenciais únicas por dispositivo e fechar serviços expostos.","explanation":"Credencial única limita o efeito de um vazamento, e reduzir serviços expostos diminui as portas de entrada usadas por botnets."}
---

## A superfície de ataque começa no dispositivo

Um dispositivo IoT é um computador pequeno, com sistema operacional, serviços de rede e credenciais. Cada item desses é uma porta de entrada. A superfície de ataque inclui o firmware, a interface de configuração, o rádio, a nuvem e o aplicativo móvel.

O erro mais comum é tratar segurança como etapa final. Se o produto foi projetado para "funcionar primeiro", a correção depois custa caro e muitas vezes não chega aos aparelhos já vendidos. Segurança precisa entrar na escolha do chip, no processo de fabricação e no contrato com o provedor de nuvem.

## Credenciais e identidade

Senhas padrão de fábrica são um presente para botnets. O caso Mirai, em 2016, mostrou o impacto: milhares de câmeras e roteadores com credenciais fracas foram recrutados para derrubar serviços. Cada dispositivo deve ter uma credencial única, gerada na fabricação e armazenada em local protegido (elemento seguro ou keystore).

Melhor ainda é usar certificados por dispositivo, com chave privada que nunca sai do hardware. Isso permite autenticação mútua com o broker e revogação individual. Usuário e senha compartilhados em todos os aparelhos significam que vazar um vaza todos.

Também vale o princípio do menor privilégio: o dispositivo só publica nos tópicos de que precisa e só recebe comandos destinados a ele. No MQTT, ACLs no broker fazem esse controle.

## Atualizações: o ciclo de vida conta

Um dispositivo sem atualização é uma vulnerabilidade com data de validade. OTA (over-the-air) precisa ser assinado, verificado antes da instalação e resistente a interrupção de energia. Se a atualização falhar no meio, o aparelho não pode virar tijolo: mantenha uma partição de recuperação.

Atualizações também exigem rollback controlado e registro de versão. Um atacante que consegue instalar firmware falso controla o dispositivo; por isso a verificação de assinatura acontece no boot (secure boot), não só no download.

O ciclo de vida é parte do contrato. Por quanto tempo o fabricante fornecerá correções? O que acontece quando o suporte termina? Dispositivos órfãos continuam na rede por anos. Planeje a substituição e informe o cliente.

## Rede e segmentação

Coloque dispositivos IoT em uma VLAN ou rede separada. Se uma câmera for comprometida, ela não deve alcançar o servidor de arquivos nem a estação de trabalho do financeiro. Regras de firewall devem permitir apenas o tráfego necessário: saída para o broker, entrada para atualização, nada além.

Desative serviços que não usa: Telnet, UPnP, portas de depuração e interfaces web antigas. Troque protocolos sem criptografia por TLS. Em redes industriais, segmentação e monitoramento passivo ajudam a detectar comportamento anômalo sem interromper a produção.

Wi-Fi de convidados não é segmentação suficiente para IoT corporativo. O objetivo é limitar o movimento lateral: se o dispositivo cai, o incidente fica contido.

## Desativar também é segurança

O fim de vida de um dispositivo raramente é planejado. Aparelhos esquecidos em armários continuam conectados, sem atualização, com credenciais antigas. Um inventário atualizado e um processo de descomissionamento — revogar certificados, apagar dados, remover da rede — reduzem esse passivo.

Monitore o que os dispositivos falam. Tráfego para destinos inesperados, tentativas de conexão em horários estranhos e aumento de volume podem indicar comprometimento. Alertas simples, comparados com uma linha de base, valem mais do que relatórios que ninguém lê.

Segurança em IoT é menos sobre um produto milagroso e mais sobre disciplina: credencial única, atualização assinada, rede segmentada e ciclo de vida conhecido. Nenhuma camada resolve sozinha; juntas, elas tornam o ataque caro e o incidente contido.
