---
id: "kafka-durabilidade"
category: "big-data"
course: "kafka"
emoji: "💾"
title: "Durabilidade: não perder nada"
summary: "Replicação entre brokers, acks do producer e retenção: o tripé contra perda de dados."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Explicar réplicas, líder e ISR"
  - "Escolher o nível de ack por criticidade"
  - "Dimensionar retenção por tempo e tamanho"
takeaways:
  - "Fator de replicação 3 tolera a perda de 2 brokers"
  - "acks=all + min.insync.replicas = escrita realmente durável"
  - "Retenção define por quanto tempo o passado é reprocessável"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual combinação garante que a mensagem sobrevive à queda de 1 broker (com RF=3)?","hint":"A escrita precisa alcançar réplicas sincronizadas suficientes.","choices":["acks=0","acks=1","acks=all com min.insync.replicas=2"],"answer":"acks=all com min.insync.replicas=2","explanation":"acks=all exige confirmação de todas as réplicas sincronizadas (ISR); com mínimo 2, a mensagem está em 2 brokers antes de confirmar — a queda de 1 não a leva."}
---

## Cópias em brokers diferentes

Cada partição tem um **líder** (atende leitura/escrita) e **réplicas** em outros brokers. O conjunto sincronizado é o **ISR**. Com fator de replicação 3, a partição existe em 3 máquinas: o cluster tolera 2 quedas sem perder dados nem disponibilidade de leitura (após eleição de novo líder).

## O preço da certeza: acks

O producer escolhe quanta confirmação exige:

- **`acks=0`** — dispara e esquece. Mais rápido, pode perder tudo.
- **`acks=1`** — o líder confirmou. Perde se o líder cair antes de replicar.
- **`acks=all`** — todas as ISR confirmaram. Lento, durável.

Combine `acks=all` com `min.insync.replicas=2` no tópico: a escrita só confirma com 2 cópias persistidas. É o padrão para dados que não podem sumir (pedidos, pagamentos).

## Retenção: por quanto tempo o passado existe

```bash
# exemplo de configuração do tópico
retention.ms=604800000        # 7 dias
retention.bytes=10737418240   # ou 10 GB, o que vier primeiro
```

Retenção por **tempo** serve a reprocessamentos recentes; por **tamanho**, a disco limitado. Tópico de auditoria guarda meses; tópico de telemetria, horas. Dimensionar retenção é dimensionar custo de disco — e o poder de voltar no tempo.

> Fim do curso. Para processamento em lote e SQL distribuído, veja Spark; para dashboards, Power BI.
