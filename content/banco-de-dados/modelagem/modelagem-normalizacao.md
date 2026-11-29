---
id: "modelagem-normalizacao"
category: "banco-de-dados"
course: "modelagem"
emoji: "📐"
title: "Normalização"
summary: "Eliminar duplicação e anomalias aplicando 1FN, 2FN e 3FN, sem perder de vista quando desnormalizar."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Reconhecer anomalias de inserção, atualização e exclusão"
  - "Aplicar a primeira, a segunda e a terceira forma normal"
  - "Avaliar quando a desnormalização é uma escolha consciente"
takeaways:
  - "1FN exige valores atômicos e sem grupos repetidos"
  - "2FN remove dependências parciais; 3FN, dependências transitivas"
  - "Desnormalize por medição, não por palpite"
sources:
  - "postgresql.org/docs — PostgreSQL License"
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual forma normal elimina dependências transitivas entre atributos não chave?","hint":"É a última das três formas clássicas.","choices":["1FN","2FN","3FN"],"answer":"3FN","explanation":"A 3FN garante que atributos não chave dependam apenas da chave, e não de outro atributo não chave."}
---

## O custo de guardar tudo junto

Imagine uma única tabela que registra pedidos, clientes e produtos:

```text
pedido_id | cliente_nome | cliente_cidade | produto | quantidade
1         | Ana          | Recife         | Teclado | 2
1         | Ana          | Recife         | Mouse   | 1
2         | Bruno        | Olinda         | Mouse   | 3
```

Funciona para uma consulta simples, mas cria três tipos de problema. **Atualização**: se Ana mudar de cidade, é preciso alterar todas as linhas dela; se uma linha ficar para trás, o banco passa a ter duas verdades. **Inserção**: não há como cadastrar um produto que ainda não foi vendido, porque a linha exige um pedido. **Exclusão**: apagar o último pedido de Bruno elimina também os dados do cliente.

Normalizar é reorganizar as tabelas para que cada fato seja guardado **uma vez**, no lugar certo. As formas normais são etapas cumulativas: para estar na 2FN é preciso estar na 1FN, e assim por diante.

## Primeira forma normal (1FN)

Uma tabela está na 1FN quando todos os valores são **atômicos** — uma informação por célula — e não existem grupos repetidos. Violações comuns:

```text
cliente | telefones
Ana     | 81 99999-1111, 81 98888-2222
```

A coluna guarda uma lista disfarçada de texto. Filtrar por um telefone específico vira `LIKE '%...%'`, sujeito a falsos positivos e impossível de indexar bem. A correção é uma tabela filha:

```sql
CREATE TABLE clientes_telefones (
  cliente_id bigint NOT NULL REFERENCES clientes (id),
  telefone   text NOT NULL,
  tipo       text NOT NULL DEFAULT 'celular',
  PRIMARY KEY (cliente_id, telefone)
);
```

O mesmo vale para colunas como `telefone1`, `telefone2`, `telefone3`: repetir colunas é outra forma de grupo repetido. Uma linha por telefone elimina o limite arbitrário.

## Segunda forma normal (2FN)

A 2FN trata de tabelas com **chave composta**. Ela exige que todo atributo não chave dependa da chave **inteira**, não só de parte dela. Considere:

```text
itens_pedido (pedido_id, produto_id, quantidade, produto_nome, produto_preco)
```

A chave é `(pedido_id, produto_id)`. `quantidade` depende do par — tudo certo. Mas `produto_nome` e `produto_preco` dependem apenas de `produto_id`: são dependências **parciais**. O nome do produto se repete em cada pedido e pode divergir entre linhas se alguém atualizar só uma.

A solução é separar o que descreve o produto:

```sql
CREATE TABLE produtos (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome  text NOT NULL,
  preco numeric(10,2) NOT NULL
);

CREATE TABLE itens_pedido (
  pedido_id  bigint NOT NULL REFERENCES pedidos (id),
  produto_id bigint NOT NULL REFERENCES produtos (id),
  quantidade integer NOT NULL CHECK (quantidade > 0),
  preco_unitario numeric(10,2) NOT NULL,
  PRIMARY KEY (pedido_id, produto_id)
);
```

Repare em `preco_unitario`: o preço praticado no momento da venda é um fato do item, não do cadastro atual do produto. Guardá-lo preserva o histórico mesmo se o preço mudar depois.

## Terceira forma normal (3FN)

A 3FN elimina **dependências transitivas**: quando um atributo não chave depende de outro atributo não chave. No exemplo inicial, `pedido_id` determina `cliente_id`, que determina `cliente_nome` e `cliente_cidade`. O nome do cliente não descreve o pedido; descreve o cliente.

```text
pedidos (id, cliente_id, criado_em, ...)
clientes (id, nome, cidade, ...)
```

Agora cada fato tem um único lugar. O mesmo raciocínio vale para CEP e cidade: se o CEP determina a cidade, guardar os dois em cada pedido abre espaço para inconsistência. A 3FN também cobre o caso de uma coluna calculada a partir de outras da mesma tabela, como `total = quantidade * preco` — se ela for armazenada, alguém precisa mantê-la sincronizada.

## Quando desnormalizar

Normalizar reduz redundância e anomalias, mas aumenta a quantidade de JOINs. Em sistemas de leitura intensa — relatórios, dashboards, catálogos —, duplicar dados de forma controlada pode ser legítimo. O erro é fazer isso antes de medir: sem uma consulta lenta real, a desnormalização só transfere complexidade para a escrita.

Quando o caso existir, prefira mecanismos que deixem a cópia explícita. Uma **view materializada** concentra a duplicação num objeto que pode ser atualizado (`REFRESH MATERIALIZED VIEW`); uma coluna denormalizada precisa de trigger, job ou código aplicando a regra em todo `INSERT` e `UPDATE`. Documente a fonte da verdade e crie testes que detectem divergência.

Uma regra prática: modele na 3FN, meça as consultas críticas e desnormalize apenas o que os números justificarem. O banco fica simples na maior parte do tempo e complexo só onde há necessidade comprovada.
