---
id: "csharp-linq"
category: "microsoft"
course: "csharp-dotnet"
emoji: "🟪"
title: "LINQ na prática"
summary: "Consultar coleções com Where, Select e GroupBy, entender lambdas e dominar a execução adiada."
level: "intermediário"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Filtrar, projetar e agrupar dados com operadores LINQ"
  - "Escrever expressões lambda e explicar o que é uma closure"
  - "Reconhecer quando uma consulta é executada e evitar enumerações repetidas"
takeaways:
  - "LINQ opera sobre IEnumerable e não altera a coleção original"
  - "A consulta é preguiçosa: executa ao ser percorrida"
  - "ToList materializa e evita rodar a mesma consulta várias vezes"
sources:
  - "learn.microsoft.com/dotnet/csharp/linq — referência; material autoral, sem cópia"
  - "learn.microsoft.com/dotnet/api/system.linq — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"O que significa execução adiada em uma consulta LINQ?","hint":"Pense na diferença entre declarar a consulta e percorrer o resultado.","choices":["A consulta só é executada quando o resultado é enumerado","A consulta é executada no momento em que é escrita","A consulta roda em uma thread separada"],"answer":"A consulta só é executada quando o resultado é enumerado","explanation":"Where, Select e OrderBy apenas montam a consulta. O trabalho acontece quando algo percorre o resultado, como um foreach, um Count ou um ToList."}
---

## O contrato IEnumerable

LINQ é um conjunto de operadores que consultam qualquer coisa que implemente `IEnumerable<T>`. Listas, arrays, dicionários, resultados de banco e até uma sequência gerada sob demanda entram no mesmo modelo. Você descreve **o que** quer, e o operador decide como percorrer.

```csharp
public record Produto(string Nome, decimal Preco, string Categoria);

var produtos = new List<Produto>
{
    new("Teclado", 120m, "Periféricos"),
    new("Mouse", 80m, "Periféricos"),
    new("Monitor", 900m, "Vídeo"),
};
```

Nenhum operador altera a lista original. `Where` devolve uma sequência filtrada; `Select`, uma sequência transformada; `OrderBy`, uma nova ordenação. Essa imutabilidade é o que permite encadear operações sem efeitos colaterais escondidos.

## Filtrar, projetar e agrupar

Os quatro operadores que resolvem a maior parte do dia a dia são `Where`, `Select`, `OrderBy` e `GroupBy`.

```csharp
var caros = produtos
    .Where(p => p.Preco > 100m)
    .OrderByDescending(p => p.Preco)
    .Select(p => new { p.Nome, p.Preco })
    .ToList();
```

`Where` recebe um predicado e mantém os itens que retornam `true`. `Select` transforma cada item — aqui em um tipo anônimo com apenas duas propriedades. `OrderByDescending` ordena; para critérios secundários, encadeie `ThenBy`. E `ToList` materializa o resultado em uma lista.

Agrupamentos seguem a mesma ideia:

```csharp
var resumo = produtos
    .GroupBy(p => p.Categoria)
    .Select(g => new
    {
        Categoria = g.Key,
        Itens = g.Count(),
        Total = g.Sum(p => p.Preco)
    });
```

Cada grupo expõe `Key` e é ele próprio uma sequência, então dá para contar, somar e até ordenar dentro dele. Para consultas de busca, `FirstOrDefault` devolve o primeiro item ou `null`; `Any` responde se existe algum; `Single` exige exatamente um e lança exceção se houver zero ou mais de um.

```csharp
var maisCaro = produtos.MaxBy(p => p.Preco);
bool temVideo = produtos.Any(p => p.Categoria == "Vídeo");
```

`MaxBy` e `MinBy` evitam ordenar a coleção inteira só para pegar um extremo.

## Expressões lambda

Uma lambda é uma função anônima passada como valor. `p => p.Preco > 100m` lê-se "dado `p`, devolva se o preço é maior que 100". O tipo é inferido pelo operador que a recebe, quase sempre um `Func<T, TResult>`.

```csharp
Func<Produto, bool> caro = p => p.Preco > 100m;
Func<Produto, string> rotulo = p => $"{p.Nome} ({p.Preco:C})";

var filtrados = produtos.Where(caro);
var rotulos = filtrados.Select(rotulo);
```

Quando a lógica passa de uma expressão, use chaves e `return`:

```csharp
var faixa = produtos.Select(p =>
{
    if (p.Preco >= 500m) return "Alto";
    if (p.Preco >= 100m) return "Médio";
    return "Baixo";
});
```

Lambdas capturam variáveis do escopo externo, formando uma **closure**. Isso é útil, mas exige cuidado: o valor capturado é o da variável no momento da execução, não o do momento em que a lambda foi criada.

```csharp
decimal limite = 100m;
var acimaDoLimite = produtos.Where(p => p.Preco > limite);

limite = 200m;   // a consulta passa a considerar 200
```

## Execução adiada

Aqui está o conceito que mais causa bugs. Uma consulta LINQ não roda quando você a escreve. `Where` e `Select` apenas montam um pipeline; a execução acontece quando algo **enumera** o resultado — um `foreach`, um `Count()`, um `ToList()`.

```csharp
var caros = produtos.Where(p => p.Preco > 100m);

produtos.Add(new Produto("Headset", 250m, "Áudio"));
Console.WriteLine(caros.Count());   // 3, o novo item entrou
```

Se você enumerar a mesma consulta duas vezes, ela roda duas vezes. Com uma lista em memória isso é barato; com uma consulta de rede, é desperdício.

```csharp
var consulta = produtos.Where(p => p.Preco > 100m);
var nomes = consulta.Select(p => p.Nome).ToList();
var total = consulta.Sum(p => p.Preco);   // filtrou de novo
```

Materialize uma vez quando o resultado for reutilizado:

```csharp
var caros = produtos.Where(p => p.Preco > 100m).ToList();
```

Operadores também diferem quanto ao consumo. `Where` e `Select` processam em fluxo, item a item. `OrderBy` e `GroupBy` precisam bufferizar tudo antes de produzir o primeiro resultado — em uma sequência infinita ou muito grande, a diferença é fatal.

## LINQ e banco de dados

Com Entity Framework, a consulta é escrita sobre `IQueryable<T>`, que representa uma árvore de expressão. O provedor traduz essa árvore para SQL e deixa o filtro e a projeção no banco.

```csharp
var ativos = db.Produtos
    .Where(p => p.Ativo && p.Preco > 100m)
    .Select(p => new { p.Id, p.Nome })
    .ToList();
```

Chamar `ToList` antes do `Where` traz a tabela inteira para a memória e filtra no cliente. Chamar `AsEnumerable()` faz o mesmo de propósito. O bom senso é manter no `IQueryable` tudo que o banco sabe traduzir e materializar só o resultado final.

Se aparecer erro de tradução, desconfie de métodos próprios e de formatações complexas dentro da lambda. O provedor não executa código C#; ele lê a expressão e tenta montar SQL equivalente.

LINQ não é só sintaxe curta: é um vocabulário comum para consultar dados em memória, em XML, em bancos e em coleções do dia a dia. Prefira consultas legíveis a cadeias enormes; se passar de cinco operadores, extraia métodos com nomes claros.

E lembre das duas regras que evitam a maioria dos problemas: consultas são preguiçosas, então materialize quando precisar reutilizar; e `IQueryable` é traduzido para o provedor, então não presuma que qualquer código C# vai rodar do outro lado.
