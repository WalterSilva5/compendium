---
id: "redis-intro"
category: "banco-de-dados"
course: "redis"
emoji: "⚡"
title: "Redis: o banco na memória"
summary: "Por que tudo em RAM é rápido, tipos nativos e os comandos que resolvem 80% dos casos."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o modelo chave-valor em memória"
  - "Operar strings, contadores e expiração"
  - "Decidir o que vai para o Redis e o que não vai"
takeaways:
  - "RAM = microssegundos; disco = milissegundos"
  - "SET/GET/INCR/EXPIRE cobrem a maioria dos usos"
  - "Redis guarda estado quente e reconstruível, não fonte da verdade"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que o comando SET sessao:42 \"dados\" EX 3600 faz?","hint":"EX define tempo de vida em segundos.","choices":["Guarda para sempre","Guarda por 1 hora e apaga sozinho","Guarda só se a chave não existir"],"answer":"Guarda por 1 hora e apaga sozinho","explanation":"EX 3600 = expira em 3600 segundos (1h). Expiração automática é a base de sessões e caches com TTL."}
---

## Velocidade tem endereço: a RAM

Bancos em disco respondem em milissegundos; o Redis, morando na RAM, responde em **microssegundos** — até mil vezes mais rápido. O preço: a memória é cara e volátil. Por isso o Redis guarda o **quente e reconstruível** (sessão, cache, placar) e o banco relacional guarda a **verdade durável** (pedidos, cadastros).

## O básico que resolve quase tudo

```bash
SET sessao:42 "dados-do-usuario" EX 3600
GET sessao:42
INCR visitas:hoje
TTL sessao:42
```

- `SET chave valor [EX segundos]` — guarda, opcionalmente com expiração.
- `GET` — lê. Chave vencida ou inexistente devolve nulo.
- `INCR` — incrementa inteiro atomicamente (contadores sem condição de corrida).
- `TTL` — segundos restantes de vida (`-1` = sem expiração, `-2` = não existe).

Chaves com `:` criam "namespaces" (`sessao:42`, `carrinho:7`) — convenção, não hierarquia real.

## Quando NÃO usar

Dados que não podem ser perdidos nem reconstruídos não moram só no Redis. Persistência em disco (RDB/AOF) reduz o risco, mas o desenho mental continua: Redis acelera, relacional assegura.

> Próximo passo: hashes, listas e sets — estruturas além da string.
