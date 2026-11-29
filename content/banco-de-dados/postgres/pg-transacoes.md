---
id: "pg-transacoes"
category: "banco-de-dados"
course: "postgres"
emoji: "🔁"
title: "Transações e MVCC"
summary: "Agrupar operações com segurança, escolher o nível de isolamento e entender versões de linha."
level: "intermediário"
minutes: 13
order: 3
symbol: ""
objectives:
  - "Controlar uma transação com BEGIN, COMMIT e ROLLBACK"
  - "Diferenciar os níveis de isolamento e seus efeitos"
  - "Explicar MVCC, vacuum e como evitar deadlocks"
takeaways:
  - "Uma transação é tudo ou nada; erro no meio exige rollback"
  - "Read Committed é o padrão; Serializable é o mais rígido e pode abortar"
  - "MVCC cria versões de linha, e o vacuum remove as obsoletas"
sources:
  - "postgresql.org/docs — PostgreSQL License"
exercise: {"type":"quiz","question":"O que o PostgreSQL faz ao detectar um deadlock entre duas transações?","hint":"Alguém precisa ceder para o sistema continuar.","choices":["Aborta uma das transações com erro","Reinicia o servidor","Executa as duas em paralelo"],"answer":"Aborta uma das transações com erro","explanation":"O detector escolhe uma vítima e devolve erro de deadlock; a aplicação deve repetir a transação abortada."}
---

## Transação e ACID

Uma transferência bancária debita uma conta e credita outra. Se o crédito falhar depois do débito, o dinheiro desaparece. A **transação** agrupa as duas operações numa unidade atômica: ou todas valem, ou nenhuma vale.

O comportamento é resumido em ACID. **Atomicidade**: tudo ou nada. **Consistência**: restrições do banco continuam válidas ao final. **Isolamento**: transações concorrentes não enxergam estados intermediários uma da outra. **Durabilidade**: depois do commit, os dados sobrevivem a queda de energia. O PostgreSQL implementa durabilidade gravando as mudanças no WAL (*Write-Ahead Log*) antes de confirmar.

## BEGIN, COMMIT e ROLLBACK

```sql
BEGIN;

UPDATE contas SET saldo = saldo - 100 WHERE id = 1;
UPDATE contas SET saldo = saldo + 100 WHERE id = 2;

COMMIT;
```

`BEGIN` inicia, `COMMIT` confirma e `ROLLBACK` desfaz tudo desde o início. Se uma instrução falhar, a transação entra em estado abortado e recusa novos comandos até você rodar `ROLLBACK`.

```sql
BEGIN;
UPDATE contas SET saldo = saldo - 100 WHERE id = 1;
-- o próximo comando viola um CHECK e falha
UPDATE contas SET saldo = saldo + 100 WHERE id = 2;
ROLLBACK;   -- o débito também é desfeito
```

`SAVEPOINT` permite desfazer só parte do trabalho:

```sql
BEGIN;
INSERT INTO pedidos (cliente_id, total) VALUES (42, 250);
SAVEPOINT antes_do_item;
INSERT INTO itens_pedido (pedido_id, produto_id) VALUES (1, 999); -- falha
ROLLBACK TO SAVEPOINT antes_do_item;
COMMIT;   -- o pedido fica, o item inválido não
```

No PostgreSQL, comandos DDL também são transacionais: um `CREATE TABLE` pode ser desfeito com `ROLLBACK`, diferente de bancos que fazem commit implícito.

## Níveis de isolamento

O nível define quais anomalias de concorrência são possíveis. O padrão é **Read Committed**: cada comando vê apenas dados confirmados antes de seu início; se outra transação confirmar durante a sua, o próximo comando já enxerga a mudança.

**Repeatable Read** fixa um snapshot no início da transação: todas as leituras veem o mesmo estado. É mais estável para relatórios, mas pode falhar com erro de serialização se duas transações tentarem atualizar a mesma linha. **Serializable** vai além e simula uma execução sequencial; o PostgreSQL usa SSI (*Serializable Snapshot Isolation*) para detectar conflitos que quebrariam essa ilusão e aborta uma das transações.

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT saldo FROM contas WHERE id = 1;
-- leituras seguintes enxergam o mesmo snapshot
COMMIT;
```

Nível mais alto não é automaticamente melhor: aumenta abortos e exige retry na aplicação. Use o mínimo que a regra de negócio precisa. Transferências e fechamentos contábeis costumam justificar `SERIALIZABLE` ou bloqueios explícitos.

## MVCC e vacuum

MVCC (*Multi-Version Concurrency Control*) permite que leitores e escritores trabalhem sem se bloquear. Em vez de sobrescrever uma linha, o `UPDATE` grava uma **nova versão** e marca a antiga como obsoleta. Cada transação enxerga a versão válida para o seu snapshot.

O controle usa identificadores de transação: `xmin` indica quem criou a versão e `xmax` quem a removeu. Versões antigas que nenhuma transação ativa pode ver são chamadas de **tuplas mortas**. Elas continuam ocupando espaço até o `VACUUM` reclaimar as páginas:

```sql
VACUUM (VERBOSE) pedidos;
VACUUM FULL pedidos;   -- reescreve a tabela e bloqueia; use com cautela
```

O **autovacuum** roda em segundo plano, mas transações longas atrapalham: enquanto uma transação antiga existe, o vacuum não pode remover versões que ela ainda poderia enxergar. O resultado é inchaço (*bloat*) e consultas mais lentas. Evite sessões com `BEGIN` aberto e ociosas por horas; monitore `pg_stat_activity` e mantenha transações curtas.

## Deadlocks

Um deadlock acontece quando duas transações seguram recursos que a outra precisa:

```text
Sessão A: BEGIN; UPDATE contas ... WHERE id = 1;   -- trava a linha 1
Sessão B: BEGIN; UPDATE contas ... WHERE id = 2;   -- trava a linha 2
Sessão A: UPDATE contas ... WHERE id = 2;          -- espera B
Sessão B: UPDATE contas ... WHERE id = 1;          -- espera A
```

O PostgreSQL detecta o ciclo após `deadlock_timeout` (1 segundo por padrão) e aborta uma das transações com erro `deadlock_detected`. A aplicação deve capturar o erro e repetir a operação.

A prevenção é mais eficiente que o retry: acesse linhas e tabelas **sempre na mesma ordem**, mantenha transações curtas e evite atualizar mais linhas do que o necessário. Para fluxos que leem e depois atualizam, `SELECT ... FOR UPDATE` bloqueia as linhas desde a leitura e reduz a janela de conflito — desde que todos os participantes usem a mesma ordem.
