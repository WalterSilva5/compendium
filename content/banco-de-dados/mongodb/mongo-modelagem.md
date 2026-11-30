---
id: "mongo-modelagem"
category: "banco-de-dados"
course: "mongodb"
emoji: "🧩"
title: "Modelagem: embutir ou referenciar"
summary: "Decidir quando aninhar dados no documento e quando separar em coleções ligadas por _id."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Aplicar a regra do uso conjunto para embutir dados"
  - "Usar referência por _id quando há crescimento ilimitado"
  - "Reconhecer os limites do documento (16 MB, aninhamento)"
takeaways:
  - "Dados usados juntos vivem juntos no mesmo documento"
  - "Listas que crescem sem fim pedem coleção separada"
  - "Referência é um _id guardado; a junção acontece na aplicação"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Um blog tem posts com milhares de comentários cada. Onde guardar os comentários?","hint":"Pense no que acontece com o tamanho do documento do post.","choices":["Embutidos no documento do post","Em coleção própria com o _id do post","Duplicados nos dois lugares"],"answer":"Em coleção própria com o _id do post","explanation":"Comentários crescem sem limite e estourariam o documento do post; em coleção separada com referência ao post, cada lado cresce de forma independente."}
---

## A pergunta da modelagem

No relacional, a resposta é quase sempre normalizar: separar em tabelas e ligar com chaves. Em documentos, a pergunta muda para **"esses dados são usados juntos?"**. Se sim, embuta; se crescem de forma independente, separe.

## Embutir: o padrão

Endereço do cliente, itens do pedido, telefones de contato — dados que só fazem sentido junto do dono e têm tamanho limitado:

```json
{
  "nome": "Ana",
  "endereco": { "rua": "Rua A, 10", "cidade": "São Paulo" },
  "telefones": ["11-9999-0001", "11-9999-0002"]
}
```

Uma leitura traz tudo de uma vez, sem junções. É o motivo número um para escolher documentos.

## Referenciar: a exceção

Quando um lado cresce sem fim — comentários de um post, leituras de um sensor — embutir estoura o documento (limite de 16 MB) e deixa cada leitura pesada. A saída é guardar o `_id` do outro lado:

```json
{ "postId": ObjectId("..."), "autor": "Beto", "texto": "Ótimo artigo!" }
```

A "junção" acontece na aplicação: busque o post, depois os comentários com aquele `postId`. Menos mágico que o `JOIN`, mas explícito e escalável.

## Guia rápido de decisão

- **Embuta** quando os dados andam juntos, têm tamanho limitado e raramente mudam sozinhos.
- **Referencie** quando há crescimento ilimitado, muitos-para-muitos ou necessidade de consultar o dado isolado.

> Próximo passo: agregar dados com o pipeline — contagens e totais sem trazer tudo para a aplicação.
