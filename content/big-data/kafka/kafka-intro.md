---
id: "kafka-intro"
category: "big-data"
course: "kafka"
emoji: "🌊"
title: "Kafka: o log que virou plataforma"
summary: "Eventos como log distribuído, tópicos e partições, e quando Kafka vence fila tradicional."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Explicar eventos como log imutável e ordenado"
  - "Diferenciar tópico, partição e offset"
  - "Decidir entre Kafka e fila tradicional"
takeaways:
  - "Tópico = categoria de eventos; partição = fatia ordenada"
  - "Consumidores leem no próprio ritmo via offsets"
  - "Retenção por tempo/tamanho permite reprocessar o passado"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que permite a um consumer novo ler eventos antigos no Kafka?","hint":"A mensagem não some após a leitura.","choices":["O offset inicial configurável, pois mensagens são retidas","Um backup manual prévio","Nada; eventos antigos se perdem"],"answer":"O offset inicial configurável, pois mensagens são retidas","explanation":"O Kafka retém mensagens por tempo/tamanho configurados; um consumer pode começar do início (earliest) e reprocessar tudo — impossível em filas que apagam ao entregar."}
---

## Tudo é evento

Pedidos criados, cliques, leituras de sensor — sistemas modernos conversam por **eventos**: fatos imutáveis do que aconteceu. O Kafka é o correio central desses fatos: quem gera publica, quem precisa consome, cada um no seu ritmo, sem acoplamento direto.

## Tópicos e partições

Um **tópico** é uma categoria nomeada de eventos (`pedidos`, `cliques`). Dentro dele, **partições** são fatias ordenadas que permitem paralelismo: cada partição é um log sequenciado onde a posição de cada mensagem se chama **offset**.

A partição é também a unidade de escala e de ordem: mensagens com a mesma chave vão sempre para a mesma partição — garantia de ordem por chave (ex.: todos os eventos do pedido 42 na ordem certa).

## Kafka vs. fila tradicional

- **Fila (RabbitMQ & cia):** mensagem entregue é mensagem removida; foco em distribuir tarefas.
- **Kafka:** mensagem **retida** por tempo/tamanho; múltiplos consumidores leem o mesmo evento, cada um no seu offset, inclusive reprocessando o passado.

Escolha fila para trabalho a fazer; escolha Kafka para fatos a observar — especialmente quando vários sistemas precisam do mesmo evento.

> Próximo passo: producers e consumers na prática.
