---
id: "redis-estruturas"
category: "banco-de-dados"
course: "redis"
emoji: "🧱"
title: "Hashes, listas e sets"
summary: "Guardar objetos em hashes, filas em listas e conjuntos únicos em sets."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Modelar objetos com hashes"
  - "Implementar filas com listas"
  - "Controlar unicidade com sets"
takeaways:
  - "Hash = objeto com campos; HGETALL lê tudo de uma vez"
  - "LPUSH + BRPOP = fila com espera bloqueante"
  - "Set garante unicidade e responde interseções"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Como implementar uma fila de tarefas com Redis?","hint":"Um lado empilha, o outro espera e desempilha.","choices":["SET/GET na mesma chave","LPUSH para entrar e BRPOP para sair bloqueando","INCR em contador"],"answer":"LPUSH para entrar e BRPOP para sair bloqueando","explanation":"LPUSH adiciona à esquerda e BRPOP retira da direita esperando se vazia — fila FIFO com espera eficiente, sem polling."}
---

## Hashes: objetos com campos

Guardar um usuário como string JSON funciona, mas impede ler um campo só. O **hash** resolve:

```bash
HSET usuario:7 nome "Ana" email "ana@ex.com" pontos 120
HGET usuario:7 nome
HGETALL usuario:7
HINCRBY usuario:7 pontos 10
```

Cada campo é independente: dá para ler e incrementar sem reescrever o objeto inteiro.

## Listas: filas prontas

```bash
LPUSH tarefas "enviar-email"
LPUSH tarefas "gerar-pdf"
BRPOP tarefas 30
```

`BRPOP` com timeout **bloqueia** esperando item — o worker dorme sem gastar CPU e acorda quando há trabalho. É a base de filas simples sem sistema dedicado.

## Sets: unicidade e conjuntos

```bash
SADD visitados:hoje "ana" "beto" "ana"
SMEMBERS visitados:hoje
SISMEMBER visitados:hoje "ana"
```

Repetido não entra: o set responde "quantos únicos?" (`SCARD`) e "já viu?" (`SISMEMBER`) em tempo constante. Com `SINTER` dá para cruzar conjuntos — quem visitou hoje **e** comprou, por exemplo.

> Próximo passo: cache com TTL e os erros que derrubam o Redis.
