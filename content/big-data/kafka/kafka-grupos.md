---
id: "kafka-grupos"
category: "big-data"
course: "kafka"
emoji: "👥"
title: "Consumer groups: escalar a leitura"
summary: "Dividir partições entre consumidores, rebalancear e dimensionar pelo número de partições."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Explicar como o grupo divide partições"
  - "Prever o efeito de adicionar ou remover consumers"
  - "Evitar os erros clássicos de rebalanceamento"
takeaways:
  - "Partição é consumida por no máximo 1 membro do grupo"
  - "Consumers ociosos = partições < membros; gargalo = partições poucas"
  - "Rebalance pausa tudo brevemente; processamento lento causa loop"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Um tópico tem 4 partições e o grupo tem 6 consumers. O que acontece?","hint":"Cada partição alimenta no máximo um membro.","choices":["Cada consumer lê 4 partições","4 consomem, 2 ficam ociosos","As partições se dividem em 6"],"answer":"4 consomem, 2 ficam ociosos","explanation":"Uma partição só pode ser atribuída a um membro do grupo; com mais membros que partições, o excedente fica ocioso. Para escalar leitura, aumente partições."}
---

## Um grupo, várias bocas

Consumers com o mesmo `group_id` formam um **grupo**: o Kafka reparte as partições entre eles, cada partição para exatamente um membro. É assim que o consumo escala horizontalmente — adicione consumers até cobrir as partições.

## A matemática do paralelismo

- **Membros ≤ partições:** cada um pega sua fatia. Ideal.
- **Membros > partições:** excedente **ocioso**. Mais consumers não ajudam.
- **Quer mais vazão?** Aumente o número de **partições** do tópico (decisão de criação; aumentar depois redistribui chaves).

Grupos diferentes são independentes: `faturamento` e `recomendacao` leem o mesmo tópico cada um no seu ritmo, sem se atrapalhar.

## Rebalance: a dança das cadeiras

Quando um membro entra, sai ou trava, o grupo **rebalanceia**: pausa tudo, redistribui partições, retoma. Durante a pausa, ninguém consome. O erro clássico é processamento mais lento que o timeout de sessão — o grupo acha que o membro morreu, rebalanceia, e o ciclo se repete eternamente. Sintomas: consumo travado com consumers vivos. Curas: processar mais rápido, aumentar `max.poll.interval.ms` ou reduzir `max.poll.records`.

> Próximo passo: durabilidade — replicação, acks e retenção.
