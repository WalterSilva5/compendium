---
id: "k8s-intro"
category: "devops"
course: "kubernetes"
emoji: "☸️"
title: "Kubernetes: o maestro dos containers"
summary: "Por que orquestrar, a arquitetura em cluster e o ciclo declarar-aplicar-observar."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Explicar o problema que o Kubernetes resolve"
  - "Identificar control plane, nodes e pods"
  - "Aplicar um manifesto com kubectl"
takeaways:
  - "Docker roda containers; Kubernetes decide onde e quantos"
  - "Tudo é objeto declarado em YAML; o cluster persegue o estado desejado"
  - "kubectl é o controle remoto do cluster"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual a diferença de papel entre Docker e Kubernetes?","hint":"Um empacota, o outro distribui.","choices":["São concorrentes que fazem o mesmo","Docker empacota containers; Kubernetes orquestra onde rodam e em que quantidade","Kubernetes substitui a imagem Docker"],"answer":"Docker empacota containers; Kubernetes orquestra onde rodam e em que quantidade","explanation":"O Docker cria e roda containers; o Kubernetes distribui esses containers pelos nodes, replica, substitui os que caem e expõe o serviço."}
---

## O problema dos muitos containers

Um container no Docker é ótimo. Cem containers espalhados em dez máquinas já é outra história: quem decide onde cada um roda? O que acontece quando uma máquina cai? Como atualizar sem derrubar o serviço? Fazer isso na mão não escala — e é aí que entra o **orquestrador**.

## O cluster em poucas peças

- **Control plane** — o "cérebro": guarda o estado desejado e toma decisões (agendar, replicar, substituir).
- **Nodes** — as máquinas trabalhadoras onde os containers de fato rodam.
- **Pod** — a menor unidade: um ou mais containers que nascem, vivem e morrem juntos, no mesmo node.

Você nunca manda "rode isso na máquina 3". Você **declara** "quero 3 cópias deste app rodando" e o cluster resolve o resto — inclusive repor cópias quando algo falha. Essa reconciliação contínua entre estado desejado e real é a ideia central.

## Declarar, aplicar, observar

Tudo no Kubernetes é um objeto descrito em **YAML** (o manifesto) e operado pelo `kubectl`:

```bash
kubectl apply -f app.yaml   # declara: "deixe assim"
kubectl get pods            # observa: "como está?"
```

`apply` é idempotente: aplicar o mesmo arquivo dez vezes dá no mesmo. Essa é a base do GitOps — o repositório vira a fonte da verdade da infraestrutura.

> Próximo passo: Pods na prática — criar, inspecionar e diagnosticar.
