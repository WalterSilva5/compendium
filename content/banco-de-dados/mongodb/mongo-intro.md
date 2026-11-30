---
id: "mongo-intro"
category: "banco-de-dados"
course: "mongodb"
emoji: "🍃"
title: "MongoDB: bancos de documentos"
summary: "O que muda do relacional para documentos, como instalar e como criar o primeiro banco."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Diferenciar bancos relacionais de bancos de documentos"
  - "Criar banco e coleção e inserir o primeiro documento"
  - "Consultar documentos no mongosh"
takeaways:
  - "Documento é um objeto JSON; coleção é o grupo de documentos"
  - "Sem esquema fixo: cada documento pode ter campos diferentes"
  - "use alterna o banco ativo, como no MySQL"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual a diferença central entre uma tabela relacional e uma coleção MongoDB?","hint":"Pense em esquema fixo versus flexível.","choices":["A coleção exige esquema fixo","A coleção aceita documentos com campos diferentes","A coleção só guarda números"],"answer":"A coleção aceita documentos com campos diferentes","explanation":"Coleções não exigem esquema fixo: cada documento pode ter seus próprios campos, enquanto a tabela exige as mesmas colunas em todas as linhas."}
---

## Tabelas viram documentos

No modelo relacional, os dados moram em tabelas de colunas fixas. No MongoDB, moram em **documentos** — objetos no formato JSON — agrupados em **coleções**. Um cliente pode ser assim:

```json
{
  "nome": "Ana",
  "email": "ana@exemplo.com",
  "pedidos": [1012, 1019]
}
```

Repare que a lista de pedidos vive **dentro** do documento do cliente. No relacional, isso seria outra tabela com chave estrangeira. Essa é a troca central: menos tabelas e junções, mais dados agrupados onde são usados.

## Conectando e criando

Com o servidor rodando, o cliente `mongosh` é a porta de entrada:

```bash
mongosh
```

Dentro dele, `use` escolhe (ou cria, ao primeiro uso) o banco ativo:

```js
use loja
db.clientes.insertOne({ nome: "Ana", email: "ana@exemplo.com" })
```

`db` é o banco ativo e `clientes` a coleção — criada automaticamente na primeira inserção. Não há `CREATE TABLE` prévio: a estrutura nasce com os dados.

## Lendo de volta

```js
db.clientes.find()
db.clientes.find({ nome: "Ana" })
```

O primeiro lista tudo; o segundo filtra por campo, como um `WHERE` simplificado. O resultado vem em JSON, pronto para o programa consumir sem conversão de linhas para objetos.

> Próximo passo: o CRUD completo — inserir, ler, atualizar e apagar.
