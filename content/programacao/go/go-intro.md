---
id: "go-intro"
category: "programacao"
course: "go"
emoji: "🐹"
title: "Introdução ao Go"
summary: "Instalação, o ciclo com go run e go build, pacotes e as variáveis curtas da linguagem."
level: "iniciante"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Instalar o Go e verificar a versão no terminal"
  - "Criar um módulo e executar o primeiro programa"
  - "Entender pacotes, imports e a declaração curta de variáveis"
takeaways:
  - "go run executa direto; go build gera um binário independente"
  - "Todo programa Go começa no pacote main, função main"
  - ":= declara e infere o tipo, mas só dentro de funções"
sources:
  - "go.dev/doc — BSD-3-Clause"
  - "go.dev/tour — BSD-3-Clause"
exercise: {"type":"quiz","question":"Qual comando compila e executa o programa sem deixar um binário no diretório?","hint":"Ele é voltado para o ciclo rápido de desenvolvimento.","choices":["go run .","go build .","go install ."],"answer":"go run .","explanation":"go run compila em um diretório temporário e executa; go build e go install gravam o binário."}
---

## Por que Go existe

Go foi criada no Google por Robert Griesemer, Rob Pike e Ken Thompson, com o objetivo de combinar a simplicidade de uma linguagem pequena com ferramentas de compilação rápidas e suporte nativo a concorrência. A linguagem tem poucas palavras-chave, formatação padronizada e uma biblioteca padrão generosa para rede, arquivos e servidores HTTP.

Três características aparecem logo no começo. A primeira é a compilação veloz, que torna o ciclo de editar e rodar quase instantâneo. A segunda é o garbage collector, que remove da sua responsabilidade a liberação manual de memória. A terceira é o modelo de concorrência baseado em goroutines e channels, que veremos adiante no curso.

## Instalação e o primeiro módulo

Baixe o instalador em `go.dev/dl` para o seu sistema ou use o gerenciador de pacotes da distribuição. Depois confirme no terminal:

```bash
go version
```

Com o Go instalado, crie uma pasta para o projeto e inicialize um módulo. O comando `go mod init` cria o arquivo `go.mod`, que registra o nome do módulo e as versões das dependências:

```bash
mkdir ola
cd ola
go mod init exemplo.com/ola
```

O nome do módulo é o caminho pelo qual o código será importado. Para projetos locais, qualquer identificador serve; para código publicado, costuma ser o endereço do repositório.

## O primeiro programa

Crie `main.go`:

```go
package main

import "fmt"

func main() {
    fmt.Println("Olá, mundo!")
}
```

A primeira linha declara o pacote. Programas executáveis usam obrigatoriamente `package main`, e a função `main` é o ponto de entrada. `import "fmt"` traz o pacote de formatação, e `fmt.Println` escreve os argumentos seguidos de uma quebra de linha.

Execute com `go run .` (o ponto indica o pacote no diretório atual) ou com `go run main.go`. Para gerar um executável:

```bash
go build -o ola .
./ola
```

A diferença é importante: `go run` é para desenvolvimento e não deixa rastro; `go build` produz um binário estático que pode ser copiado para outra máquina da mesma arquitetura sem instalar o Go. Já `go install` grava o binário no diretório definido por `GOBIN` ou `GOPATH/bin`.

## Pacotes, imports e a biblioteca padrão

Todo arquivo Go pertence a um pacote. Arquivos no mesmo diretório compartilham o pacote e podem usar funções e tipos uns dos outros sem import. Para usar código de outro pacote, importe o caminho:

```go
import (
    "fmt"
    "strings"
)
```

O uso é sempre qualificado: `strings.ToUpper("go")`, `fmt.Printf`. A biblioteca padrão cobre bastante terreno: `net/http` para servidores e clientes HTTP, `os` para arquivos, `encoding/json` para JSON, `time` para datas e durações, `errors` para erros. Consultar `pkg.go.dev` é o caminho mais direto para descobrir a API de cada pacote.

Uma particularidade é que imports não usados são **erro de compilação**, não apenas aviso. O mesmo vale para variáveis locais declaradas e não usadas. A linguagem força um código limpo, o que incomoda no início e depois vira vantagem. A ferramenta `gofmt` ajusta a formatação automaticamente, e `go vet` aponta suspeitas comuns.

## Variáveis curtas e tipos básicos

Dentro de funções, `:=` declara e inicializa inferindo o tipo:

```go
nome := "Ana"
idade := 34
altura := 1.68
ativo := true

fmt.Printf("%s tem %d anos e %.2f m\n", nome, idade, altura)
fmt.Println("ativo:", ativo)
```

`nome` vira `string`, `idade` vira `int`, `altura` vira `float64` e `ativo` vira `bool`. Go não faz conversão implícita entre tipos numéricos: somar `int` com `float64` exige conversão explícita, como `float64(idade)`. Isso evita uma classe de bugs silenciosos.

Para declarar sem inicializar, use `var`. O valor inicial é o **zero value** do tipo: `0` para números, `""` para string, `false` para bool, `nil` para ponteiros, slices, maps e interfaces.

```go
var contador int      // 0
var titulo string     // ""
const pi = 3.14159    // constante, sem tipo fixo até o uso
```

Constantes são resolvidas em tempo de compilação e não podem ser alteradas. Com isso, você já tem o essencial para criar programas pequenos: pacote, imports, função `main`, variáveis e a saída formatada do `fmt`.
