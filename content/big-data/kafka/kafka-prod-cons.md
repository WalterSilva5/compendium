---
id: "kafka-prod-cons"
category: "big-data"
course: "kafka"
emoji: "📨"
title: "Producers e consumers"
summary: "Publicar com chave de particionamento, consumir com poll e confirmar com commit."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Publicar mensagens com chave"
  - "Consumir em loop com poll"
  - "Confirmar offsets com commit"
takeaways:
  - "Chave decide a partição (e a ordem por entidade)"
  - "poll entrega lotes; seu código processa um a um"
  - "Commit marca até onde foi; sem ele, reprocessa"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Para que serve o commit de offsets do consumer?","hint":"Ele marca progresso de leitura.","choices":["Apagar as mensagens","Registrar até onde leu, para retomar sem repetir","Acelerar o broker"],"answer":"Registrar até onde leu, para retomar sem repetir","explanation":"O offset commitado é o marcador de progresso; ao reiniciar, o consumer retoma dali. Sem commit, ele relê tudo desde o último ponto marcado."}
---

## Publicando com chave

```python
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers="kafka:9092",
    value_serializer=lambda v: json.dumps(v).encode(),
)
producer.send("pedidos", key=b"42", value={"total": 189.9})
producer.flush()
```

A `key` decide a partição (mesma chave, mesma partição, ordem garantida). Sem chave, as mensagens se espalham round-robin — bom para distribuir carga, ruim quando a ordem por entidade importa.

## Consumindo em loop

```python
from kafka import KafkaConsumer

consumer = KafkaConsumer(
    "pedidos",
    bootstrap_servers="kafka:9092",
    group_id="faturamento",
    auto_offset_reset="earliest",
)
for msg in consumer:
    processar(msg.value)   # poll implícito no iterador
```

O loop bloqueia em `poll` esperando lotes; cada mensagem chega com tópico, partição e offset. O `group_id` identifica o grupo (detalhe na próxima aula); `earliest` diz para começar do início se nunca leu.

## Confirmando: o commit

Por padrão, offsets são commitados periodicamente em background — simples, mas pode **repetir** (falhou depois de processar, antes do commit) ou **pular** (commit antes de processar e caiu no meio). Para controle fino, desligue o autocommit e confirme manualmente após processar cada lote. Escolha consciente entre "ao menos uma vez" e "no máximo uma vez" — exatamente-uma-vez exige idempotência ou transações.

> Próximo passo: consumer groups — escalar o consumo.
