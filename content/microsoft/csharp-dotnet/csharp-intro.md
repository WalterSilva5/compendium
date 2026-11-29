---
id: "csharp-intro"
category: "microsoft"
course: "csharp-dotnet"
emoji: "🟪"
title: "C# e .NET: primeiros passos"
summary: "Instalar o SDK, criar um app de console, entender tipos e dar os primeiros passos com classes."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Criar e executar um projeto de console com o .NET SDK"
  - "Escolher tipos adequados para números, texto e valores lógicos"
  - "Declarar uma classe com propriedades, construtor e métodos"
takeaways:
  - "O SDK compila e executa; o runtime só executa"
  - "decimal é a escolha para dinheiro; double, para medidas"
  - "Propriedades com set privado protegem o estado do objeto"
sources:
  - "learn.microsoft.com/dotnet/csharp — referência; material autoral, sem cópia"
  - "learn.microsoft.com/dotnet/core — referência; material autoral, sem cópia"
exercise: {"type":"quiz","question":"Qual comando compila e executa um projeto de console na pasta atual?","hint":"Existe um comando que só compila e outro que cria o projeto.","choices":["dotnet run","dotnet build","dotnet new"],"answer":"dotnet run","explanation":"dotnet run compila o projeto e executa o resultado. dotnet build apenas compila, e dotnet new cria um projeto a partir de um template."}
---

## O que é .NET

O .NET é a plataforma de execução da Microsoft: um **runtime** que roda o programa e um conjunto de bibliotecas padrão. O **SDK** vai além e inclui o compilador, os templates e a ferramenta de linha de comando `dotnet`. Para desenvolver, instale o SDK; para apenas executar um programa publicado, basta o runtime.

A plataforma é multiplataforma. O mesmo código roda em Windows, Linux e macOS, e o C# é a linguagem principal, com atualizações anuais. Desde o .NET 6, as versões pares são de suporte longo (LTS) e as ímpares, de suporte curto. Vale conferir qual versão está instalada antes de seguir um tutorial antigo:

```bash
dotnet --info
```

Se o comando não existir, falta o SDK. A instalação pode ser feita pelo site oficial ou pelo gerenciador de pacotes do sistema.

## O primeiro projeto

Crie uma pasta e um projeto de console:

```bash
dotnet new console -o OlaMundo
cd OlaMundo
dotnet run
```

O template gera dois arquivos: `OlaMundo.csproj`, com as configurações do projeto, e `Program.cs`, com o código. O `.csproj` é um XML simples:

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

O `TargetFramework` precisa corresponder a uma versão instalada — ajuste se o seu SDK for outro. Com `ImplicitUsings`, os namespaces mais comuns já vêm importados; com `Nullable`, o compilador avisa sobre possíveis valores nulos.

Em versões recentes, `Program.cs` usa **top-level statements**: não é preciso escrever `class Program` nem `static void Main`. O código do arquivo é o ponto de entrada.

```csharp
Console.Write("Seu nome: ");
string? nome = Console.ReadLine();

Console.WriteLine($"Olá, {nome ?? "visitante"}!");
Console.WriteLine($"Hoje é {DateTime.Now:dd/MM/yyyy}.");
```

O `$` antes das aspas habilita interpolação: expressões entre chaves são avaliadas e convertidas para texto. O `??` devolve o lado direito quando o esquerdo é nulo.

## Tipos que você vai usar todo dia

C# é uma linguagem de tipos estáticos: toda variável tem um tipo definido em tempo de compilação. `var` não é tipagem dinâmica — é apenas inferência, o compilador descobre o tipo pelo valor atribuído.

| Tipo | Uso típico | Observação |
|---|---|---|
| `int` | contadores, ids pequenos | 32 bits |
| `long` | ids grandes, timestamps | 64 bits |
| `decimal` | dinheiro e preços | base 10, sem erro de arredondamento binário |
| `double` | medidas físicas, estatística | ponto flutuante binário |
| `bool` | verdadeiro ou falso | não aceita 0 ou 1 |
| `string` | texto | imutável, referência |
| `DateTime` | data e hora | cuidado com fuso |

Para dinheiro, use `decimal` com o sufixo `m`: `decimal preco = 19.90m;`. Usar `double` para valores monetários produz diferenças de centavos que aparecem no fechamento do mês.

Os **tipos por valor** (`int`, `decimal`, `bool`, `DateTime`, structs) guardam o dado diretamente. Os **tipos por referência** (`string`, classes, arrays) guardam um endereço para o objeto. Strings são imutáveis: cada concatenação cria uma nova instância, e por isso laços longos devem usar `StringBuilder`.

Com nullable reference types habilitado, `string` significa "não nulo" e `string?` admite nulo. O compilador usa isso para avisar antes de um `NullReferenceException` acontecer em produção.

## Classes e objetos

Uma classe agrupa dados e comportamento. Propriedades expõem estado; métodos executam ações. Um construtor garante que o objeto nasça válido.

```csharp
public class ContaBancaria
{
    public string Titular { get; }
    public decimal Saldo { get; private set; }

    public ContaBancaria(string titular, decimal saldoInicial)
    {
        if (string.IsNullOrWhiteSpace(titular))
            throw new ArgumentException("Titular obrigatório", nameof(titular));

        Titular = titular;
        Saldo = saldoInicial;
    }

    public void Depositar(decimal valor)
    {
        if (valor <= 0)
            throw new ArgumentOutOfRangeException(nameof(valor));

        Saldo += valor;
    }

    public bool Sacar(decimal valor)
    {
        if (valor <= 0 || valor > Saldo)
            return false;

        Saldo -= valor;
        return true;
    }
}
```

`Titular` só pode ser definido no construtor; `Saldo` pode ser lido de fora, mas alterado apenas pela própria classe. Esse é o encapsulamento na prática: o objeto controla suas regras, e quem usa não mexe no estado por acidente.

```csharp
var conta = new ContaBancaria("Ana", 100m);
conta.Depositar(50m);
Console.WriteLine(conta.Saldo);   // 150
```

Para carregar dados sem comportamento, um `record` reduz código:

```csharp
public record Cliente(string Nome, string Email);

var cliente = new Cliente("Ana", "ana@exemplo.com");
Console.WriteLine(cliente);   // Cliente { Nome = Ana, Email = ana@exemplo.com }
```

Records ganham igualdade por valor, `ToString` legível e a possibilidade de copiar com alteração (`cliente with { Email = "novo@exemplo.com" }`).

## Organizando o crescimento

Um projeto pequeno cabe em poucos arquivos. Quando cresce, separe responsabilidades: modelos em uma pasta, serviços em outra, configuração no `.csproj`. Namespaces acompanham as pastas e evitam colisão de nomes.

Pacotes externos entram pelo NuGet:

```bash
dotnet add package Newtonsoft.Json
dotnet build
```

Para distribuir, `dotnet publish -c Release` gera os arquivos necessários. O próximo passo natural é praticar coleções (`List<T>`, `Dictionary<TKey, TValue>`), tratamento de exceções e leitura de arquivos — e, depois, consultas com LINQ, que merecem uma aula própria.
