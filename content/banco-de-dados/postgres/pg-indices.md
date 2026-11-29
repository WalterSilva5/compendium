---
id: "pg-indices"
category: "banco-de-dados"
course: "postgres"
emoji: "⚡"
title: "Índices e performance"
summary: "Como o PostgreSQL encontra linhas, como ler o EXPLAIN e quando um índice realmente compensa."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Explicar o que um índice B-tree armazena"
  - "Interpretar Seq Scan e Index Scan no EXPLAIN"
  - "Decidir quando criar um índice e reconhecer seu custo"
takeaways:
  - "Índice troca espaço e escrita por leitura mais rápida"
  - "EXPLAIN mostra o plano; EXPLAIN ANALYZE executa e mede"
  - "Índices compostos só ajudam buscas que usam o prefixo à esquerda"
sources:
  - "postgresql.org/docs — PostgreSQL License"
exercise: {"type":"quiz","question":"Qual comando mostra o plano de execução sem rodar a consulta?","hint":"Existe uma variante que executa e mede tempos reais.","choices":["EXPLAIN","EXPLAIN ANALYZE","VACUUM ANALYZE"],"answer":"EXPLAIN","explanation":"EXPLAIN apenas exibe o plano estimado; EXPLAIN ANALYZE executa a consulta e compara estimativas com tempos reais."}
---

## O que é um índice

Uma tabela é armazenada em páginas de 8 KB, e uma consulta sem índice precisa ler as páginas uma a uma para encontrar as linhas que satisfazem o filtro. Esse é o **Sequential Scan**: correto, mas proporcional ao tamanho da tabela.

Um índice é uma estrutura auxiliar ordenada que permite saltar direto às páginas relevantes. O tipo padrão no PostgreSQL é o **B-tree**, uma árvore balanceada que mantém as chaves ordenadas e permite buscar por igualdade (`=`), faixas (`<`, `>`, `BETWEEN`) e ordenação (`ORDER BY`). A chave primária já cria um índice automaticamente; chaves estrangeiras **não** são indexadas sozinhas.

```sql
CREATE INDEX idx_produtos_nome ON produtos (nome);
```

O índice guarda a chave e uma referência à linha física. Quando a consulta pede poucas linhas, o ganho pode ser enorme. Quando pede a tabela quase inteira, ler sequencialmente costuma ser mais barato — e o planejador sabe disso.

## Lendo o plano com EXPLAIN

`EXPLAIN` mostra a estratégia escolhida sem executar a consulta:

```sql
EXPLAIN
SELECT * FROM pedidos WHERE cliente_id = 42;
```

A saída traz o tipo de nó (`Seq Scan`, `Index Scan`, `Bitmap Heap Scan`), o custo estimado, o número de linhas e a largura média. O custo é uma unidade abstrata, não milissegundos: serve para comparar planos. Já `EXPLAIN ANALYZE` executa de verdade e mostra tempo real e linhas efetivas:

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM pedidos WHERE cliente_id = 42;
```

`BUFFERS` revela quantas páginas vieram do cache e quantas exigiram leitura de disco. A comparação entre `rows` estimado e `actual rows` indica se as estatísticas estão atualizadas. Se a diferença for grande, rode `ANALYZE pedidos;` para recalcular. O planejador decide com base em estatísticas, custo relativo e seletividade — não existe "sempre use índice".

## Quando indexar

Os melhores candidatos são colunas usadas em filtros, junções e ordenações frequentes:

```sql
-- buscas por cliente, já ordenadas por data
CREATE INDEX idx_pedidos_cliente_data
  ON pedidos (cliente_id, criado_em DESC);

-- e-mails são consultados sem diferenciar maiúsculas
CREATE INDEX idx_usuarios_email_lower ON usuarios (lower(email));

-- só os pedidos pendentes importam para a fila
CREATE INDEX idx_pedidos_pendentes
  ON pedidos (criado_em)
  WHERE status = 'pendente';
```

No índice composto, a ordem importa: ele atende buscas por `cliente_id`, por `cliente_id + criado_em`, mas não por `criado_em` sozinho. Esse é o **prefixo à esquerda**. Índices parciais reduzem tamanho quando a consulta sempre filtra o mesmo subconjunto; índices de expressão atendem funções como `lower()`, desde que a consulta use a mesma expressão.

Antes de criar, verifique se já existe um índice equivalente e se a consulta realmente roda com frequência. Índice usado uma vez por mês raramente paga o custo.

## O custo de escrita

Cada `INSERT`, `UPDATE` e `DELETE` precisa atualizar todos os índices afetados. Um índice a mais significa mais páginas para manter, mais WAL gerado e menor taxa de escrita. Em tabelas com muitas atualizações, o excesso de índices também aumenta o trabalho do autovacuum e o espaço em disco.

Atualizações que não mudam colunas indexadas podem usar **HOT updates**, mais baratos porque não atualizam os índices. Por isso, indexar demais uma tabela quente tem efeito colateral direto na latência.

Para descobrir índices inúteis:

```sql
SELECT relname, indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;
```

`idx_scan = 0` desde o último reset é um sinal de candidato à remoção — confirme antes, porque pode haver consultas sazonais. Para criar um índice em produção sem bloquear escritas, use `CREATE INDEX CONCURRENTLY`, que é mais lento e **não pode** rodar dentro de uma transação.

## Um método simples

Meça primeiro: identifique a consulta lenta com `pg_stat_statements` ou logs, rode `EXPLAIN (ANALYZE, BUFFERS)` e veja onde o tempo está. Crie um índice para o filtro mais seletivo, meça de novo e compare. Se o plano continuar preferindo `Seq Scan`, investigue estatísticas e seletividade antes de forçar o índice. Performance é experimento, não receita.
