---
id: "ts-tipos"
category: "web"
course: "typescript"
emoji: "🧾"
title: "Tipos, interfaces e generics"
summary: "Compor tipos com união, interfaces, generics e os utility types da biblioteca padrão."
level: "intermediário"
minutes: 13
order: 2
symbol: ""
objectives:
  - "Escolher entre type e interface com critérios claros"
  - "Modelar variações com uniões e estreitamento de tipo"
  - "Escrever funções genéricas e reutilizar utility types"
takeaways:
  - "interface descreve contratos de objeto; type também cobre uniões e aliases"
  - "Uniões com um campo literal discriminante simplificam o narrowing"
  - "Partial, Pick, Omit e Record evitam repetir estruturas"
sources:
  - "typescriptlang.org/docs — documentação oficial (Apache-2.0)"
exercise: {"type":"quiz","question":"Qual utility type transforma todas as propriedades de um tipo em opcionais?","hint":"O nome sugere uma parte de um todo.","choices":["Readonly","Partial","Required"],"answer":"Partial","explanation":"Partial<T> marca todas as propriedades como opcionais; Readonly torna imutáveis e Required torna obrigatórias."}
---

## type e interface

As duas formas descrevem a estrutura de um valor:

```ts
interface Usuario {
  id: number;
  nome: string;
}

type Produto = {
  id: number;
  nome: string;
};
```

Para objetos simples, são quase intercambiáveis. As diferenças aparecem em casos específicos. `interface` pode ser **reaberta** e ter declarações mescladas — útil para estender tipos de bibliotecas. `type` aceita qualquer tipo à direita: uniões, interseções, tuplas, condicionais. Além disso, `interface` pode ser implementada por classes (`class X implements Usuario`), enquanto um alias de união não pode.

Um critério prático: use `interface` para contratos de objetos públicos que podem ganhar extensões, e `type` para aliases, uniões e composições. O time pode padronizar de outra forma; o importante é manter consistência.

```ts
interface Usuario {
  ativo: boolean;   // mesclado à declaração anterior
}

type Status = "ativo" | "inativo" | "pendente";
```

## Uniões e estreitamento

Uma união diz que o valor pode ser de mais de um tipo. Antes de acessar propriedades específicas, o TypeScript exige que você **estreite** o tipo:

```ts
function formatar(valor: string | number): string {
  if (typeof valor === "number") {
    return valor.toFixed(2);   // aqui o tipo é number
  }
  return valor.trim();          // aqui é string
}
```

O `typeof` é um dos guardas mais comuns; também existem `instanceof`, `Array.isArray` e checagem de propriedade (`"erro" in resposta`). Para objetos com variações, o padrão mais legível é a **união discriminada**: todos os membros compartilham um campo literal que identifica o caso.

```ts
type Resposta =
  | { tipo: "sucesso"; dados: string[] }
  | { tipo: "erro"; mensagem: string };

function tratar(r: Resposta) {
  if (r.tipo === "sucesso") {
    return r.dados.length;   // o compilador sabe que existe "dados"
  }
  return r.mensagem;         // e aqui só existe "mensagem"
}
```

Com `switch` sobre `r.tipo`, o compilador verifica se todos os casos foram tratados. Se um novo membro for adicionado à união, o esquecimento vira erro de compilação.

## Generics

Generics permitem escrever código que funciona com vários tipos sem abrir mão da checagem. Pense em `<T>` como um parâmetro de tipo, preenchido no momento do uso:

```ts
function primeiro<T>(lista: T[]): T | undefined {
  return lista[0];
}

const n = primeiro([1, 2, 3]);        // number | undefined
const s = primeiro(["a", "b"]);       // string | undefined
```

Sem o generic, a alternativa seria `any` (perde informação) ou uma função por tipo (duplica código). Restrições deixam o generic mais útil:

```ts
function buscarPorId<T extends { id: number }>(itens: T[], id: number): T | undefined {
  return itens.find((item) => item.id === id);
}
```

Aqui `T` precisa ter `id`. Também é possível usar `keyof` para aceitar apenas chaves existentes:

```ts
function obter<T, K extends keyof T>(obj: T, chave: K): T[K] {
  return obj[chave];
}
```

`T[K]` é o tipo do valor naquela chave, então `obter(usuario, "nome")` devolve `string` e uma chave inexistente nem compila.

## Utility types

A biblioteca padrão traz tipos prontos que derivam outros tipos. Os mais usados:

```ts
interface Produto {
  id: number;
  nome: string;
  preco: number;
  estoque: number;
}

type ProdutoParcial = Partial<Produto>;          // tudo opcional
type ProdutoPublico = Pick<Produto, "id" | "nome">; // só esses campos
type ProdutoSemEstoque = Omit<Produto, "estoque">;  // todos menos esse
type Catalogo = Record<string, Produto>;          // objeto indexado por string
type ProdutoImutavel = Readonly<Produto>;         // sem reatribuição
```

`Partial` é comum em formulários e atualizações parciais; `Pick` e `Omit` evitam expor campos internos em APIs; `Record` descreve mapas. Eles são implementados em TypeScript e podem ser lidos na própria instalação, o que ajuda a entender tipos mais avançados.

## Um modelo completo

```ts
type Pagamento =
  | { metodo: "pix"; chave: string }
  | { metodo: "cartao"; ultimos4: string; parcelas: number };

interface Pedido {
  id: string;
  itens: Array<{ produtoId: number; quantidade: number }>;
  pagamento: Pagamento;
}

type ResumoPedido = Pick<Pedido, "id"> & { total: number };
```

Repare que os tipos se compõem: união para as formas de pagamento, `Pick` e interseção para o resumo. Tipos bem modelados tornam estados inválidos impossíveis de representar — por exemplo, um pagamento por cartão sem `parcelas` simplesmente não compila.
