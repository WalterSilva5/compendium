---
id: "k8s-servicos"
category: "devops"
course: "kubernetes"
emoji: "🌐"
title: "Services: endereço estável"
summary: "Expor Pods com Services, entender ClusterIP/NodePort/LoadBalancer e checar com port-forward."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Explicar por que Pods precisam de um Service na frente"
  - "Escolher entre ClusterIP, NodePort e LoadBalancer"
  - "Testar localmente com port-forward"
takeaways:
  - "Service é o endereço fixo na frente de Pods que mudam"
  - "ClusterIP = interno; NodePort = porta do node; LoadBalancer = IP externo"
  - "port-forward testa sem expor nada"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Quando usar um Service do tipo LoadBalancer?","hint":"Pense em quem precisa alcançar o serviço.","choices":["Para tráfego só interno ao cluster","Para expor o serviço à internet com IP externo","Para guardar segredos"],"answer":"Para expor o serviço à internet com IP externo","explanation":"O LoadBalancer provisiona um IP externo (via provedor de nuvem) que distribui para os Pods. Tráfego interno usa ClusterIP."}
---

## O problema do endereço

Pods morrem e renascem com IPs diferentes. Nenhum cliente — nem outro serviço do cluster — deveria apontar para um IP de Pod. O **Service** resolve isso: um nome DNS e um IP virtual estáveis que distribuem o tráfego entre os Pods saudáveis do momento.

```yaml
apiVersion: v1
kind: Service
metadata:
  name: site
spec:
  selector:
    app: site
  ports:
    - port: 80
      targetPort: 80
```

O `selector` casa com os rótulos dos Pods (os mesmos do Deployment). O Service observa quem está pronto e balanceia entre eles — Pod novo entra na rota, Pod morto sai.

## Os três tipos

- **ClusterIP** (padrão) — acessível **só de dentro** do cluster. É o tipo certo para comunicação entre serviços (API chamando banco, frontend chamando API interna).
- **NodePort** — abre a mesma porta em **todos os nodes**. Útil para testes e clusters locais, raramente para produção.
- **LoadBalancer** — pede ao provedor de nuvem um IP/balanceador **externo**. É a porta de entrada pública do serviço.

## Testando sem expor

```bash
kubectl port-forward service/site 8080:80
```

O `port-forward` tunela `localhost:8080` até o Service, sem criar nada no cluster. Perfeito para conferir no navegador antes de decidir como expor de verdade.

> Fim do curso. Para tráfego HTTP com roteamento por domínio e TLS, o próximo passo natural é o Ingress.
