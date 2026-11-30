---
id: "redis-cache"
category: "banco-de-dados"
course: "redis"
emoji: "💨"
title: "Cache com TTL e armadilhas"
summary: "Padrão cache-aside, invalidação, chaves que explodem e memória cheia."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Aplicar o padrão cache-aside com TTL"
  - "Invalidar cache na escrita"
  - "Evitar chaves gigantes e expiração em massa"
takeaways:
  - "Leia do cache; errou, busque na fonte e guarde com TTL"
  - "Toda escrita invalida o que ela torna obsoleto"
  - "TTL com jitter evita avalanche de expirações"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Milhares de chaves com o mesmo TTL expiram juntas e o banco afunda. Como evitar?","hint":"Espalhe os vencimentos.","choices":["Aumentar o TTL de todas","Adicionar jitter aleatório ao TTL","Desligar a expiração"],"answer":"Adicionar jitter aleatório ao TTL","explanation":"Jitter espalha as expirações no tempo, diluindo a recomposição. Sem ele, tudo vence junto e o thundering herd derruba a fonte."}
---

## O padrão cache-aside

```python
def get_produto(pid):
    dados = redis.get(f"produto:{pid}")
    if dados:
        return json.loads(dados)          # cache hit
    dados = banco.buscar_produto(pid)     # miss: fonte da verdade
    redis.set(f"produto:{pid}", json.dumps(dados), ex=300)
    return dados
```

Leia do cache; errou, busque na fonte e **guarde com TTL** (aqui, 5 minutos). Dados levemente defasados em troca de velocidade — aceite só quando o negócio tolerar.

## Invalidação: a parte difícil

Cache desatualizado mente. Regra: **toda escrita invalida o que ela torna obsoleto**:

```python
def atualizar_preco(pid, novo):
    banco.atualizar(pid, novo)
    redis.delete(f"produto:{pid}")   # próxima leitura reconstrói
```

Apagar (em vez de atualizar o cache) é mais seguro: a próxima leitura reconstrói a partir da fonte. Os dois erros clássicos são esquecer de invalidar e invalidar a chave errada.

## Armadilhas operacionais

- **Chave gigante** — valor de megabytes bloqueia o Redis single-thread ao serializar. Limite prático: centenas de KB por valor.
- **Expiração em massa** — milhares de TTLs iguais vencem juntos e afundam a fonte. Some jitter: `ex=300 + random(0, 60)`.
- **Memória cheia** — configure `maxmemory` + política (`allkeys-lru`): sem elas, o Redis pode parar de aceitar escritas ou ser morto pelo SO.

> Fim do curso. Para filas pesadas e eventos, veja Kafka; para verdade durável, SQL e Postgres.
