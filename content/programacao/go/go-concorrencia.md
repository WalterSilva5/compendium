---
id: "go-concorrencia"
category: "programacao"
course: "go"
emoji: "🧵"
title: "Goroutines e channels"
summary: "Como executar tarefas concorrentes, sincronizar com canais e evitar os erros mais comuns."
level: "intermediário"
minutes: 13
order: 3
symbol: ""
objectives:
  - "Iniciar goroutines e entender o ciclo de vida do programa"
  - "Sincronizar envio e recebimento com channels e select"
  - "Coordenar um grupo de tarefas com sync.WaitGroup"
takeaways:
  - "Goroutines são baratas, mas ainda precisam de um critério de término"
  - "Canal sem buffer sincroniza; com buffer, desacopla até encher"
  - "select serve para esperar várias operações e aplicar timeout"
sources:
  - "go.dev/doc — BSD-3-Clause"
  - "go.dev/ref/spec — BSD-3-Clause"
exercise: {"type":"quiz","question":"O que acontece ao enviar um valor para um canal sem buffer quando ninguém está recebendo?","hint":"Pense na sincronização entre remetente e destinatário.","choices":["O envio bloqueia até alguém receber","O valor é descartado","O programa encerra com erro imediato"],"answer":"O envio bloqueia até alguém receber","explanation":"Canais sem buffer funcionam como um encontro: o envio só completa quando há um receptor pronto."}
---

## Goroutines: concorrência barata

Uma goroutine é uma função executando de forma concorrente com o restante do programa. Para iniciar uma, basta prefixar a chamada com `go`:

```go
package main

import (
    "fmt"
    "time"
)

func main() {
    go func() {
        fmt.Println("trabalhando...")
        time.Sleep(100 * time.Millisecond)
        fmt.Println("concluído")
    }()

    time.Sleep(200 * time.Millisecond)
    fmt.Println("fim do main")
}
```

Goroutines começam com pilhas pequenas que crescem sob demanda, então criar milhares delas é viável. O runtime as multiplexa sobre um número menor de threads do sistema operacional. Ainda assim, elas não são gratuitas: cada uma consome memória e precisa terminar em algum momento.

O detalhe crucial é que, quando `main` retorna, o programa inteiro termina, mesmo que outras goroutines estejam no meio de uma tarefa. Por isso, o exemplo acima usa `Sleep` — uma solução frágil e nada idiomática. O jeito correto é sincronizar.

## Channels: canais de comunicação

Um channel transporta valores entre goroutines e, ao mesmo tempo, sincroniza quem envia e quem recebe:

```go
ch := make(chan int)
go func() {
    ch <- 21 * 2 // envia
}()
resultado := <-ch // recebe
fmt.Println(resultado) // 42
```

Canais sem buffer são um ponto de encontro: o envio bloqueia até existir um receptor, e o recebimento bloqueia até existir um valor. Isso já resolve o problema do exemplo anterior, porque `<-ch` espera a goroutine terminar de enviar.

Canais com buffer aceitam envios enquanto houver espaço:

```go
fila := make(chan string, 3)
fila <- "a"
fila <- "b"
fmt.Println(<-fila) // a
```

O buffer desacopla temporariamente as partes, mas não elimina a necessidade de coordenação. Encher um canal cheio também bloqueia. Quem envia fecha o canal com `close(ch)` quando não há mais valores; quem recebe pode usar a forma de dois valores para detectar o fechamento:

```go
valor, aberto := <-ch
if !aberto {
    fmt.Println("canal fechado")
}
```

Regra de ouro: apenas o remetente fecha. Fechar um canal já fechado, ou enviar nele, causa pânico.

## select: esperando várias possibilidades

`select` é como um `switch` para operações de canal. Ele bloqueia até um dos casos estar pronto e escolhe aleatoriamente entre os prontos:

```go
select {
case msg := <-mensagens:
    fmt.Println("recebi:", msg)
case <-time.After(2 * time.Second):
    fmt.Println("tempo esgotado")
case <-ctx.Done():
    fmt.Println("cancelado:", ctx.Err())
}
```

Esse padrão resolve timeout e cancelamento de forma limpa. O `default` torna a operação não bloqueante e é útil para tentar enviar sem travar:

```go
select {
case fila <- item:
    // enviado
default:
    // fila cheia: descarta ou guarda para depois
}
```

Usar `default` dentro de um loop sem pausa pode consumir CPU à toa; avalie se é isso mesmo que você quer.

## WaitGroup: coordenando várias tarefas

`sync.WaitGroup` conta goroutines pendentes. Você incrementa antes de iniciar, decrementa no fim e espera até o contador zerar:

```go
var wg sync.WaitGroup
for i := 1; i <= 3; i++ {
    wg.Add(1)
    go func(id int) {
        defer wg.Done()
        fmt.Println("worker", id)
    }(i)
}
wg.Wait()
```

O `defer wg.Done()` garante o decremento mesmo se houver pânico no meio. Passe o valor de `i` como argumento — capturar a variável do loop diretamente já causou bugs clássicos, embora versões recentes da linguagem tenham mudado esse comportamento para cada iteração.

Quando várias goroutines precisam alterar um estado compartilhado, `sync.Mutex` protege a seção crítica. Channels são ótimos para transferir dados e sinalizar; mutex é mais direto para proteger um contador ou cache. Escolha o que deixa o fluxo mais legível.

## Quando não usar concorrência

Concorrência não deixa um código magicamente mais rápido. Se a tarefa é sequencial, limitada por CPU em um único núcleo ou rápida o bastante, adicionar goroutines só aumenta a complexidade. O ganho aparece quando há espera: rede, disco, banco de dados ou cálculos independentes que podem rodar em paralelo.

Cuidado também com vazamentos de goroutine: uma goroutine bloqueada para sempre em um canal que ninguém lê mantém memória viva até o programa acabar. Rode seus testes com `go run -race` ou `go test -race` para detectar condições de corrida, e prefira encerrar tudo por meio de `context.Context` em serviços de longa duração.
