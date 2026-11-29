---
id: "pg-intro"
category: "banco-de-dados"
course: "postgres"
emoji: "🐘"
title: "PostgreSQL: primeiros passos"
summary: "Subir um servidor, conectar pelo psql e criar a primeira tabela com dados."
level: "iniciante"
minutes: 11
order: 1
symbol: ""
objectives:
  - "Instalar o PostgreSQL e abrir o psql"
  - "Criar uma tabela com tipos e restrições adequados"
  - "Inserir e consultar registros com SQL"
takeaways:
  - "psql é o cliente de terminal; \\dt, \\d e \\q resolvem a navegação básica"
  - "bigint identity é a forma moderna de chave autoincremental"
  - "Use numeric para dinheiro e timestamptz para datas com fuso"
sources:
  - "postgresql.org/docs — PostgreSQL License"
exercise: {"type":"quiz","question":"Qual comando do psql lista as tabelas do banco atual?","hint":"É um comando de barra, não SQL.","choices":["\\dt","\\l","SHOW TABLES"],"answer":"\\dt","explanation":"\\dt lista tabelas; \\l lista bancos; SHOW TABLES não existe no PostgreSQL."}
---

## Instalar e subir o servidor

PostgreSQL é um servidor de banco de dados: um processo fica rodando em segundo plano e os clientes se conectam a ele por rede ou socket local. A instalação varia conforme o sistema.

```bash
# Debian/Ubuntu
sudo apt install postgresql
sudo systemctl start postgresql

# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16
```

Também é possível usar Docker, o que isola o banco do resto da máquina:

```bash
docker run --name pg \
  -e POSTGRES_PASSWORD=minhasenha \
  -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data \
  -d postgres:16
```

A porta padrão é 5432 e o superusuário criado pelo pacote costuma se chamar `postgres`. Confirme a versão com `psql --version`.

## O cliente psql

`psql` é o cliente oficial de linha de comando. Para conectar:

```bash
psql -h localhost -U postgres -d postgres
```

`-h` é o host, `-U` o usuário e `-d` o banco. Dentro do psql, comandos SQL terminam com ponto e vírgula; sem ele, o prompt continua esperando. Os **meta-comandos** começam com barra invertida e não precisam de ponto e vírgula:

```text
\l            lista os bancos
\c loja       conecta ao banco "loja"
\dt           lista as tabelas do schema atual
\d produtos   descreve colunas, tipos, índices e restrições
\dn           lista os schemas
\q            sai
```

Criar um banco novo pode ser feito fora do psql, com `createdb loja`, ou dentro dele com `CREATE DATABASE loja;`. Depois, `\c loja` passa a trabalhar nesse banco.

## Criar a primeira tabela

```sql
CREATE TABLE produtos (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome       text        NOT NULL,
  preco      numeric(10,2) NOT NULL CHECK (preco >= 0),
  ativo      boolean     NOT NULL DEFAULT true,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
```

Cada linha descreve uma coluna e seu tipo. `GENERATED ALWAYS AS IDENTITY` faz o banco gerar o id automaticamente, sem depender de sequências manuais. `PRIMARY KEY` garante unicidade e cria um índice. `NOT NULL` impede ausência de valor; `CHECK` valida uma regra; `DEFAULT` preenche quando a coluna é omitida.

Tipos comuns e quando usá-los:

- `integer`/`bigint`: números inteiros. Prefira `bigint` para chaves que podem crescer muito.
- `numeric(p,s)`: decimal exato, ideal para dinheiro. `real` e `double precision` são aproximados e acumulam erro.
- `text`: string de tamanho variável, sem limite prático. `varchar(n)` só vale quando o limite é uma regra de negócio.
- `boolean`: verdadeiro/falso, sem os inteiros 0/1 de outros bancos.
- `date`, `timestamp`, `timestamptz`: data, data e hora sem fuso, data e hora com fuso. Para eventos, use `timestamptz`.
- `uuid`: identificadores globais; `jsonb`: JSON consultável e indexável.

## Inserir e consultar

```sql
INSERT INTO produtos (nome, preco)
VALUES ('Teclado mecânico', 349.90),
       ('Mouse sem fio', 129.50)
RETURNING id, nome;
```

`RETURNING` devolve os valores gerados, útil para obter o id sem uma segunda consulta. Para ler:

```sql
SELECT id, nome, preco
FROM produtos
WHERE ativo = true
ORDER BY preco DESC
LIMIT 10;
```

Atualizar e remover exigem `WHERE`; sem ele, a operação atinge todas as linhas:

```sql
UPDATE produtos SET preco = 319.90 WHERE id = 1;
DELETE FROM produtos WHERE id = 2;
```

Antes de rodar um `UPDATE` ou `DELETE`, teste o filtro com um `SELECT` que use a mesma condição. Em produção, envolver a operação numa transação e conferir a contagem de linhas afetadas evita surpresas.

## Próximos passos

Com o básico, o fluxo natural é aprender a modelar tabelas relacionadas, consultar com JOINs e entender índices. O psql também aceita arquivos (`\i script.sql`) e saída formatada (`\x` para modo expandido), o que ajuda a inspecionar resultados largos. Guarde os scripts de criação no controle de versão: o banco também é código.
