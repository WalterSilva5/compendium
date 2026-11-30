---
id: "k8s-deploy"
category: "devops"
course: "kubernetes"
emoji: "🚀"
title: "Deployments: réplicas e updates"
summary: "Manter N cópias rodando, atualizar por rolling update e voltar atrás com rollback."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Declarar réplicas com um Deployment"
  - "Atualizar a imagem com rolling update"
  - "Reverter uma versão com rollout undo"
takeaways:
  - "Deployment garante N Pods iguais o tempo todo"
  - "Rolling update troca aos poucos, sem zerar o serviço"
  - "rollout history + undo é o plano B embutido"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Como voltar para a versão anterior de um Deployment problemático?","hint":"O comando começa com rollout.","choices":["kubectl delete deployment e recriar","kubectl rollout undo deployment/<nome>","kubectl scale --replicas=0"],"answer":"kubectl rollout undo deployment/<nome>","explanation":"O Deployment guarda o histórico de revisões; rollout undo reverte para a anterior sem recriar nada na mão."}
---

## Do Pod avulso ao gerenciado

Criar Pods na mão funciona para teste, mas ninguém quer recriar na unha quando um morre ou quando precisa de cinco cópias. O **Deployment** é o gerente: você diz quantas réplicas quer, e ele mantém esse número — criando, matando e substituindo Pods conforme preciso.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: site
spec:
  replicas: 3
  selector:
    matchLabels:
      app: site
  template:
    metadata:
      labels:
        app: site
    spec:
      containers:
        - name: web
          image: nginx:1.27
```

O `template` é o "molde" do Pod; o `selector` diz quais Pods pertencem a este Deployment (os rótulos precisam bater). Mudou o molde? O Deployment providencia a troca.

## Atualizando sem derrubar

Trocar a imagem é uma linha:

```bash
kubectl set image deployment/site web=nginx:1.28
```

Por padrão rola um **rolling update**: sobe um Pod novo, espera ficar pronto, desliga um velho — e repete. O serviço nunca zera. Dá para acompanhar com `kubectl rollout status deployment/site` e pausar/cancelar se algo cheirar mal.

## O plano B embutido

```bash
kubectl rollout history deployment/site
kubectl rollout undo deployment/site
```

Cada mudança gera uma revisão guardada. Se a versão nova quebrou em produção, `rollout undo` volta para a anterior em segundos — sem caçar YAML antigo. Por isso deployments versionados no Git + rollout formam uma dupla tão forte.

> Próximo passo: Services — dar endereço estável para quem chama.
