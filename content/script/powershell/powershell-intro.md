---
id: "powershell-intro"
category: "script"
course: "powershell"
emoji: "💙"
title: "PowerShell: primeiros passos"
summary: "Cmdlets, pipeline de objetos, ajuda embutida e variáveis: o modelo mental que destrava o PowerShell."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Diferenciar cmdlets de programas externos e ler a nomenclatura Verbo-Substantivo"
  - "Usar o pipeline sabendo que ele transporta objetos, não texto"
  - "Encontrar ajuda e inspecionar propriedades com Get-Help e Get-Member"
takeaways:
  - "Cmdlets seguem Verbo-Substantivo e devolvem objetos .NET"
  - "O pipeline passa objetos; formatação é a última etapa, não o dado"
  - "Get-Help, Get-Command e Get-Member respondem quase tudo sem internet"
sources:
  - "learn.microsoft.com/powershell (referência) — material autoral"
  - "github.com/PowerShell/PowerShell — MIT"
exercise: {"type":"quiz","question":"Qual comando mostra as propriedades e os métodos dos objetos que chegam pelo pipeline?","hint":"Ele revela o tipo real do objeto e o que dá para fazer com ele.","choices":["Get-Member","Get-Help","Select-Object"],"answer":"Get-Member","explanation":"Get-Member inspeciona o objeto e lista propriedades, métodos e o tipo .NET. Get-Help documenta comandos; Select-Object escolhe propriedades para a saída."}
---

## Um shell diferente

PowerShell é ao mesmo tempo um shell e uma linguagem de script construída sobre o .NET. Ele nasceu no Windows para automatizar tarefas administrativas, mas hoje roda também no Linux e no macOS. Existem duas linhagens: o Windows PowerShell 5.1, embutido no sistema, e o PowerShell 7 ou superior, instalado à parte e chamado pelo executável `pwsh`.

A diferença mais importante em relação ao Bash não está na sintaxe, e sim no que circula pelo pipeline. Enquanto shells tradicionais transportam texto, o PowerShell transporta **objetos**: instâncias de classes .NET com propriedades e métodos. Isso elimina uma camada de parsing e muda a forma de pensar em automação.

```powershell
$PSVersionTable
Get-Command Get-Process
```

O primeiro comando mostra a versão e os detalhes da instalação. O segundo confirma que `Get-Process` existe e informa o módulo de origem e o tipo de comando; com `-Syntax`, mostra também os parâmetros.

## Cmdlets: Verbo-Substantivo

Os comandos nativos do PowerShell são **cmdlets**, pronunciados “command-lets”. Eles seguem a convenção `Verbo-Substantivo`: `Get-Process`, `Stop-Service`, `New-Item`, `Remove-Item`. O verbo indica a ação e o substantivo, o recurso. A lista de verbos aprovados é mantida pela Microsoft e pode ser consultada com `Get-Verb`, o que ajuda a prever nomes e a manter consistência em scripts próprios.

Parâmetros começam com hífen e aceitam valores posicionais ou nomeados:

```powershell
Get-ChildItem
Get-ChildItem -Path C:\Temp -Filter *.log -Recurse
Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
Stop-Process -Name notepad -WhatIf
```

`Get-ChildItem` lista arquivos e pastas; `-Path` escolhe o local, `-Filter` restringe no provedor e `-Recurse` desce a árvore. `Stop-Process` encerra processos, mas `-WhatIf` apenas mostra o que seria feito — um recurso valioso para testar comandos destrutivos. Nem todo cmdlet suporta `-WhatIf`; ele aparece quando o autor declara suporte a `ShouldProcess`.

Muitos cmdlets têm aliases herdados do `cmd.exe` e do Unix: `ls`, `dir`, `gci`, `cat`, `rm`. Aliases são atalhos de digitação, não nomes diferentes de comando. Em scripts compartilhados, prefira o nome completo: quem lê agradece, e o alias pode variar entre versões.

## Pipeline de objetos

O pipeline `|` entrega o objeto inteiro para o próximo comando. Não há conversão para texto no meio do caminho:

```powershell
Get-Service |
  Where-Object Status -eq 'Running' |
  Select-Object Name, DisplayName
```

`Get-Service` devolve objetos `ServiceController`. `Where-Object` filtra pelos valores das propriedades; `Select-Object` cria novos objetos com apenas as propriedades pedidas. Se você mandar o resultado para `Format-Table`, a saída será texto formatado para exibição, e não um objeto útil para continuar processando. Por isso, formate sempre no final.

`Get-Member` é a ferramenta de exploração:

```powershell
(Get-Process -Id $PID) | Get-Member
```

Ela mostra o tipo e a lista de propriedades e métodos. Saber que um processo tem `WorkingSet64`, `CPU` e `Id` permite filtrar e ordenar sem chutar nomes. `$PID` é uma variável automática com o identificador do processo atual.

## Ajuda que está sempre por perto

O PowerShell foi projetado para ser descoberto no terminal:

```powershell
Get-Help Get-ChildItem
Get-Help Get-ChildItem -Examples
Get-Help about_Redirection
Get-Command -Noun Service
Update-Help
```

`Get-Help` abre a documentação do comando, incluindo sintaxe, parâmetros e exemplos; `-Examples` pula direto para os casos de uso. Os tópicos `about_*` explicam conceitos da linguagem, como redirecionamento, variáveis e operadores. `Get-Command -Noun Service` lista tudo que mexe com serviços. `Update-Help` baixa a ajuda atualizada, mas pode exigir privilégios e acesso à internet.

## Variáveis e saída

Variáveis começam com `$` e não precisam de declaração:

```powershell
$nome = 'Ana'
$idade = 30
"Olá, $nome"
'Olá, $nome'
$total = (Get-ChildItem).Count
$mapa = @{ Nome = 'Ana'; Idade = 30 }
$lista = @(1, 2, 3)
```

Aspas duplas interpolam variáveis e subexpressões; aspas simples mantêm o texto literal. `@()` cria um array e `@{}` cria uma tabela hash. O PowerShell não diferencia maiúsculas de minúsculas em nomes de cmdlets e variáveis, mas a consistência ajuda na leitura.

As comparações usam operadores com hífen, não `==`:

```powershell
if ($idade -ge 18) {
  'maior de idade'
} else {
  'menor de idade'
}
```

`-eq`, `-ne`, `-gt`, `-lt`, `-ge` e `-le` comparam valores; `-like` faz comparação com curingas. Por padrão, comparações de string ignoram maiúsculas e minúsculas; o prefixo `c` (`-ceq`) torna a comparação sensível.

No Windows, a política de execução controla se scripts `.ps1` podem rodar. Ela é uma proteção contra acidentes, não uma fronteira de segurança: um script assinado ou liberado ainda pode fazer qualquer coisa que o usuário permitir. Trate scripts baixados como código de terceiros e leia antes de executar.
