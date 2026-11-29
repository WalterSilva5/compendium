---
id: "modelagem-intro"
category: "banco-de-dados"
course: "modelagem"
emoji: "🧩"
title: "Modelagem relacional"
summary: "Transformar requisitos em entidades, atributos, chaves e relacionamentos antes de escrever SQL."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Identificar entidades e atributos a partir de um problema"
  - "Escolher chaves primárias e estrangeiras"
  - "Representar relacionamentos 1:1, 1:N e N:N"
takeaways:
  - "Entidade é o substantivo relevante; atributo é o dado que a descreve"
  - "A chave primária identifica a linha; a estrangeira cria o vínculo"
  - "N:N sempre vira uma tabela associativa"
sources:
  - "postgresql.org/docs — PostgreSQL License"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Como um relacionamento N:N é representado no modelo relacional?","hint":"As duas tabelas precisam se referenciar sem duplicar linhas.","choices":["Com uma chave estrangeira em uma das tabelas","Com uma tabela associativa que referencia as duas","Duplicando as colunas das duas tabelas"],"answer":"Com uma tabela associativa que referencia as duas","explanation":"A tabela intermediária guarda um par de chaves estrangeiras e normalmente usa as duas como chave primária composta."}
---

## Do problema ao modelo

Modelar é decidir **quais fatos** o banco guarda e **como eles se relacionam** antes de criar tabelas. Um erro nessa etapa custa caro depois: colunas que se contradizem, dados repetidos e consultas que precisam de gambiarras.

O ponto de partida são os requisitos em linguagem natural. "Um cliente faz vários pedidos, e cada pedido tem vários itens" já contém as entidades e as cardinalidades. O trabalho é separar substantivos relevantes (cliente, pedido, produto), verbos que viram relações (faz, contém) e adjetivos que viram atributos (nome, data, preço).

O processo costuma ter três camadas. O **modelo conceitual** é uma visão do negócio, sem se preocupar com tipos do banco. O **modelo lógico** define tabelas, colunas e chaves. O **modelo físico** escolhe tipos, índices e detalhes do PostgreSQL. Começar pelo conceitual evita que decisões de ferramenta escondam problemas de domínio.

## Entidades e atributos

Uma **entidade** representa um conjunto de coisas do mesmo tipo: clientes, produtos, pedidos. Cada instância é uma linha; cada **atributo** é uma característica dessa instância.

```text
Cliente
  id
  nome
  email
  data_cadastro
```

Escolha atributos que pertençam de fato à entidade. O nome do produto pertence ao produto; o nome do cliente não pertence ao pedido, mesmo que apareça na nota fiscal. Guardar o nome do cliente dentro de `pedidos` duplicaria o dado e criaria duas versões quando o cadastro fosse corrigido.

Atributos multivalorados — vários telefones, vários endereços — não cabem numa coluna só sem violar a ideia de valor atômico. A solução relacional é uma tabela separada (`telefones_cliente`). Atributos derivados, como `total` de um pedido, podem ser calculados; guardá-los exige decidir quem mantém o valor sincronizado.

## Chaves

A **chave primária** identifica cada linha de forma única. Pode ser natural (o CPF, o código de barras) ou substituta (*surrogate*), como um `id` gerado pelo banco. Chaves naturais mudam com mais frequência do que parece — e-mail muda, documento pode ser corrigido —, por isso muitas equipes preferem `id` estável e colocam a regra natural numa restrição `UNIQUE`.

```sql
CREATE TABLE clientes (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome  text NOT NULL,
  email text NOT NULL UNIQUE
);
```

A **chave estrangeira** é uma coluna que referencia a chave primária de outra tabela. Ela garante integridade referencial: não existe pedido para um cliente inexistente. O banco também pode definir o que fazer ao apagar o pai (`ON DELETE RESTRICT`, `CASCADE`, `SET NULL`); escolher isso é uma decisão de negócio, não um detalhe.

Uma tabela pode ter chave primária **composta**, formada por mais de uma coluna. É o caso típico de tabelas associativas, onde o par de ids é único.

## Relacionamentos

**1:1** — cada linha de A se liga a no máximo uma de B. Exemplo: usuário e perfil. No relacional, a chave estrangeira fica em um dos lados com `UNIQUE`, garantindo que ninguém tenha dois perfis.

```sql
CREATE TABLE perfis (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_id bigint NOT NULL UNIQUE REFERENCES usuarios (id),
  bio       text
);
```

**1:N** — um cliente tem vários pedidos, mas cada pedido pertence a um cliente. A chave estrangeira fica no lado **N** (pedidos), porque é lá que existe um único valor para apontar.

```sql
CREATE TABLE pedidos (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id bigint NOT NULL REFERENCES clientes (id),
  total      numeric(10,2) NOT NULL DEFAULT 0,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
```

**N:N** — um aluno cursa vários cursos e um curso tem vários alunos. Nenhuma das tabelas pode guardar uma única referência para a outra. Cria-se uma **tabela associativa** com duas chaves estrangeiras e, em geral, uma chave primária composta:

```sql
CREATE TABLE matriculas (
  aluno_id bigint NOT NULL REFERENCES alunos (id),
  curso_id bigint NOT NULL REFERENCES cursos (id),
  matriculado_em date NOT NULL DEFAULT current_date,
  PRIMARY KEY (aluno_id, curso_id)
);
```

Se a relação tiver atributos próprios — data de matrícula, nota, status —, eles pertencem à tabela associativa, não às pontas.

## Do modelo ao SQL

Antes de escrever DDL, desenhe as entidades e ligue-as com linhas anotadas com a cardinalidade. Verifique três perguntas para cada relação: quem aponta para quem, o vínculo é obrigatório e o que acontece quando um lado é removido. O SQL é a consequência de respostas claras; inverter a ordem costuma produzir esquemas que funcionam no primeiro teste e falham no primeiro mês de uso.
