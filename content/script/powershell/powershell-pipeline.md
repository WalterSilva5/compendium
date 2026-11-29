---
id: "powershell-pipeline"
category: "script"
course: "powershell"
emoji: "🔗"
title: "Pipeline e automação"
summary: "Filtrar, transformar e agregar objetos no pipeline, empacotar a lógica em funções e distribuir em módulos."
level: "intermediário"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Filtrar e transformar objetos com Where-Object e ForEach-Object"
  - "Agregar resultados com Measure-Object e Group-Object"
  - "Escrever funções com parâmetros e organizá-las em módulos reutilizáveis"
takeaways:
  - "Where-Object filtra sem alterar o objeto; ForEach-Object transforma cada item"
  - "Funções devem devolver objetos e usar verbos aprovados"
  - "Módulos empacotam funções e um manifesto controla versão e exportação"
sources:
  - "learn.microsoft.com/powershell (referência) — material autoral"
  - "github.com/PowerShell/PowerShell — MIT"
exercise: {"type":"quiz","question":"No PowerShell 7, como uma função dentro de ForEach-Object -Parallel acessa uma variável do escopo externo?","hint":"Cada iteração paralela roda em um runspace separado.","choices":["Com $using:nomeDaVariavel","Com $global:nomeDaVariavel","Basta usar $nomeDaVariavel"],"answer":"Com $using:nomeDaVariavel","explanation":"Cada bloco paralelo roda em outro runspace. O modificador using copia o valor da variável externa para dentro do bloco; $global se refere ao escopo global daquele runspace, não ao chamador."}
---

## Filtrar e transformar

O pipeline do PowerShell é uma esteira de objetos. `Where-Object` decide quem continua; `ForEach-Object` produz um novo valor para cada item. A diferença parece pequena, mas define como você escreve automações legíveis.

```powershell
Get-Process |
  Where-Object { $_.WorkingSet64 -gt 200MB } |
  Sort-Object WorkingSet64 -Descending |
  Select-Object Name, Id,
    @{Name='MB'; Expression={ [math]::Round($_.WorkingSet64 / 1MB, 1) }}
```

Dentro de um bloco de script, `$_` representa o objeto atual. `200MB` é um literal numérico; o PowerShell entende os sufixos `KB`, `MB`, `GB` e `TB`. `Select-Object` aceita propriedades calculadas no formato `@{Name=...; Expression=...}`, o que permite montar a saída sem alterar o objeto original.

Para filtros simples, existe a sintaxe abreviada:

```powershell
Get-Service | Where-Object Status -eq 'Running'
Get-ChildItem *.log | Where-Object Length -gt 1MB
```

Ela é equivalente a um bloco com `$_.Status -eq 'Running'`, só que mais curta. Quando a condição envolve várias propriedades ou lógica booleana, volte ao bloco:

```powershell
Get-Process | Where-Object {
  $_.WorkingSet64 -gt 100MB -and $_.ProcessName -notlike 'svchost*'
}
```

`ForEach-Object` executa um bloco para cada item e emite o que o bloco produzir:

```powershell
Get-ChildItem *.log | ForEach-Object {
  '{0}: {1} bytes' -f $_.Name, $_.Length
}
```

O operador `-f` formata a string. Se o bloco não emitir nada, o item desaparece do pipeline. `ForEach-Object` também aceita os blocos `-Begin`, `-Process` e `-End`, úteis para inicializar estado e totalizar no fim.

No PowerShell 7, `-Parallel` distribui as iterações em vários runspaces:

```powershell
$pasta = Get-Location
1..4 | ForEach-Object -Parallel {
  "item $_ em $using:pasta"
} -ThrottleLimit 2
```

Cada iteração paralela tem seu próprio escopo. Para ler uma variável de fora, use `$using:`. `-ThrottleLimit` limita quantas rodam ao mesmo tempo; paralelizar demais costuma piorar o desempenho e complicar o diagnóstico.

## Agregar e resumir

`Measure-Object` calcula contagem, soma, média, mínimo e máximo. `Group-Object` agrupa por valor de propriedade:

```powershell
Get-ChildItem -Recurse -File | Measure-Object Length -Sum
Get-ChildItem | Group-Object Extension |
  Sort-Object Count -Descending
```

O primeiro comando devolve um objeto com `Count` e `Sum`. O segundo mostra quantos arquivos existem por extensão, ordenados do mais comum para o menos comum. `Sort-Object -Unique` remove duplicatas, e `Select-Object -Unique` faz o mesmo na saída.

## Funções

Uma função empacota um trecho de pipeline e recebe parâmetros nomeados:

```powershell
function Get-TamanhoMb {
  [CmdletBinding()]
  param(
    [Parameter(Mandatory)]
    [string]$Caminho
  )

  $bytes = (Get-ChildItem -Path $Caminho -Recurse -File |
    Measure-Object Length -Sum).Sum

  [math]::Round($bytes / 1MB, 2)
}
```

`[CmdletBinding()]` transforma a função em uma função avançada, com parâmetros comuns como `-Verbose` e `-ErrorAction`. `[Parameter(Mandatory)]` obriga o chamador a informar o caminho; se faltar, o PowerShell pergunta interativamente, o que é útil no console e perigoso em automação. Para automação, valide o parâmetro antes ou use um host não interativo, em vez de depender do prompt.

O nome deve seguir Verbo-Substantivo com um verbo aprovado. `Get-Verb` lista os aceitos. Funções devem devolver objetos, não texto formatado: quem chama pode filtrar, ordenar e converter. Evite `Write-Host` para dados; ele escreve na interface e não entra no pipeline. Para diagnóstico, `Write-Verbose` e `Write-Information` são melhores.

Quando a função recebe entrada pelo pipeline, os blocos `begin`, `process` e `end` dividem o trabalho:

```powershell
function Measure-Linha {
  [CmdletBinding()]
  param(
    [Parameter(ValueFromPipeline)]
    [string]$Texto
  )

  begin { $contador = 0 }
  process { $contador++ }
  end { $contador }
}
```

`begin` roda uma vez, `process` roda para cada item e `end` fecha o resultado. Esse é o mesmo modelo que os cmdlets nativos usam.

## Módulos

Um módulo reúne funções relacionadas para reutilização. O formato mais simples é um arquivo `.psm1`:

```powershell
function Get-Relatorio {
  param([string]$Pasta = '.')
  Get-ChildItem -Path $Pasta -File |
    Select-Object Name, Length, LastWriteTime
}

Export-ModuleMember -Function Get-Relatorio
```

`Import-Module ./Ferramentas.psm1` carrega o arquivo na sessão. Se o módulo não chamar `Export-ModuleMember`, todas as funções ficam visíveis; com a chamada, só as listadas são exportadas. Para distribuição, um manifesto `.psd1` gerado por `New-ModuleManifest` registra versão, autor, dependências e comandos exportados.

O PowerShell procura módulos nos diretórios de `$env:PSModulePath`. `Get-Module -ListAvailable` mostra o que está instalado, e `Get-Module` mostra o que está carregado. O arquivo de perfil `$PROFILE` é executado no início de cada sessão e serve para preferências pessoais, não para substituir um módulo.

## Erros e segurança

Por padrão, muitos erros não interrompem o script. Para tratá-los, use `try/catch` com `-ErrorAction Stop`:

```powershell
try {
  Get-Content $arquivo -ErrorAction Stop
} catch {
  Write-Error "Falha ao ler: $($_.Exception.Message)"
}
```

`$ErrorActionPreference = 'Stop'` no topo do script torna o comportamento consistente. Antes de operações destrutivas, valide caminhos com `Test-Path` e use `-WhatIf` quando o cmdlet suportar. A política de execução do Windows não impede que um script malicioso rode depois de liberado; permissões, assinatura de código e revisão continuam sendo necessárias.
