---
id: "k8s-pods"
category: "devops"
course: "kubernetes"
emoji: "📦"
title: "Pods: onde o app mora"
summary: "Criar Pods, ler status e logs, e entender por que Pods são descartáveis."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Descrever um Pod em YAML"
  - "Inspecionar status, eventos e logs"
  - "Diagnosticar os erros mais comuns"
takeaways:
  - "Pod é efêmero: nunca guarde estado só nele"
  - "describe mostra eventos; logs mostra a saída do app"
  - "ImagePullBackOff e CrashLoopBackOff têm causas típicas"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O Pod está em CrashLoopBackOff. O que isso indica?","hint":"O nome diz: caiu, tentou de novo, caiu de novo.","choices":["A imagem não foi encontrada","O container inicia e falha repetidamente","O node está sem disco"],"answer":"O container inicia e falha repetidamente","explanation":"CrashLoopBackOff = o processo do container morre logo após iniciar, o Kubernetes tenta de novo com espera crescente. Causa típica: erro no próprio app ou comando de inicialização errado."}
---

## O manifesto mínimo

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: site
spec:
  containers:
    - name: web
      image: nginx:1.27
      ports:
        - containerPort: 80
```

Quatro campos contam a história: `apiVersion` + `kind` dizem **o que** é o objeto; `metadata` o identifica; `spec` descreve o **desejado** — aqui, um container `web` com a imagem nginx expondo a porta 80.

## Observando

```bash
kubectl get pods
kubectl describe pod site
kubectl logs site
kubectl logs site --previous
```

- `get` — o retrato rápido: nome, pronto?, status, reinícios, idade.
- `describe` — o prontuário: eventos ordenados contam o que o cluster tentou fazer.
- `logs` — a saída do app (stdout/stderr). Com `--previous`, a do container anterior — ouro quando o atual já morreu.

## Diagnosticando os clássicos

- **ImagePullBackOff** — não baixou a imagem: nome/tag errados, repositório privado sem credencial ou sem rede.
- **CrashLoopBackOff** — baixou, iniciou, morreu, repetiu: bug no app, porta errada, variável de ambiente faltando.
- **Pending** — nem saiu do lugar: sem recurso no node ou volume não montado.
- **Evicted** — o node expulsou por falta de memória/disco: app estourando limite.

## Pods são gado, não pets

Pods nascem com IP próprio, morrem e são substituídos com outro IP. Nunca aponte nada fixo para um Pod nem guarde dados só no disco dele — para identidade estável e armazenamento, existem Services, StatefulSets e Volumes, temas das próximas aulas e cursos.

> Próximo passo: Deployments — réplicas, updates sem downtime e rollback.
