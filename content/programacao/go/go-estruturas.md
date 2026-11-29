---
id: "go-estruturas"
category: "programacao"
course: "go"
emoji: "🧱"
title: "Structs, slices e maps"
summary: "Como agrupar dados, crescer listas dinâmicas e usar mapas com métodos e range."
level: "iniciante"
minutes: 11
order: 2
symbol: ""
objectives:
  - "Definir structs e adicionar métodos com receivers de valor ou ponteiro"
  - "Criar slices, acrescentar elementos e entender capacidade"
  - "Usar maps com verificação de existência e percorrer com range"
takeaways:
  - "Structs agrupam campos nomeados e podem ter métodos"
  - "append pode realocar e devolver um slice novo; sempre reatribua"
  - "Maps não têm ordem garantida e não são seguros para escrita concorrente"
sources:
  - "go.dev/tour — BSD-3-Clause"
  - "go.dev/ref/spec — BSD-3-Clause"
exercise: {"type":"quiz","question":"O que append retorna quando a capacidade do slice não é suficiente?","hint":"Pense no novo array que precisa ser alocado por trás dos panos.","choices":["Um novo slice, que pode apontar para um array realocado","Nada, pois append altera o slice original no lugar","Um array de tamanho fixo"],"answer":"Um novo slice, que pode apontar para um array realocado","explanation":"append sempre devolve o slice atualizado; se faltar capacidade, ele aloca um array maior e copia os elementos."}
---

## Structs: dados com nome

Uma `struct` agrupa campos relacionados sob um único tipo. Em vez de carregar variáveis soltas, você modela o conceito:

```go
type Produto struct {
    Nome  string
    Preco float64
    Estoque int
}

p := Produto{Nome: "Café", Preco: 24.90, Estoque: 10}
fmt.Println(p.Nome, p.Preco)
```

Campos não informados recebem o zero value do tipo. Também é possível usar a forma posicional `Produto{"Café", 24.90, 10}`, mas ela é frágil: se alguém adicionar um campo no meio, o código quebra. Prefira sempre os nomes.

Structs podem ser comparadas com `==` quando todos os campos são comparáveis, e podem ser aninhadas. Um campo pode ser um ponteiro para outra struct, o que é útil para representar relações opcionais ou evitar cópias grandes. Diferente de classes, Go não tem herança; a composição é feita embutindo um tipo:

```go
type Endereco struct {
    Cidade string
}

type Cliente struct {
    Nome string
    Endereco
}

c := Cliente{Nome: "Ana", Endereco: Endereco{Cidade: "Recife"}}
fmt.Println(c.Cidade) // campo promovido
```

## Métodos e receivers

Métodos são funções associadas a um tipo. O tipo entre parênteses antes do nome da função é o **receiver**:

```go
func (p Produto) Total() float64 {
    return p.Preco * float64(p.Estoque)
}

func (p *Produto) AplicarDesconto(percentual float64) {
    p.Preco *= 1 - percentual/100
}
```

Com receiver de valor, o método recebe uma cópia e não altera o original. Com receiver de ponteiro, ele trabalha sobre o valor real. A regra prática é usar ponteiro quando o método modifica o estado ou quando a struct é grande; valor quando ela é pequena e imutável. O compilador ajusta automaticamente `p.AplicarDesconto(10)` para `(&p).AplicarDesconto(10)` quando `p` é endereçável.

Métodos permitem que tipos definidos por você satisfaçam interfaces. Uma interface descreve um conjunto de métodos, e qualquer tipo que os tenha implementa a interface implicitamente. Esse é o mecanismo de polimorfismo da linguagem, mas fica para outro momento do curso.

## Slices: listas que crescem

Um slice é uma visão sobre um array, composta por ponteiro, tamanho (`len`) e capacidade (`cap`). Ele é o tipo mais usado para sequências:

```go
nums := []int{1, 2, 3}
nums = append(nums, 4, 5)

fmt.Println(len(nums), cap(nums)) // 5 e uma capacidade maior ou igual a 5
```

`append` devolve um slice novo. Se a capacidade atual não bastar, ele aloca um array maior, copia os elementos e devolve um slice apontando para o novo array. Por isso, o resultado **precisa ser reatribuído**: `append(nums, 6)` sem atribuição descarta o crescimento. A capacidade cresce de forma amortizada, então anexar n elementos custa O(n) no total.

Você pode criar um slice vazio com capacidade reservada, o que evita realocações em loops:

```go
resultado := make([]int, 0, 1000)
for i := 0; i < 1000; i++ {
    resultado = append(resultado, i*i)
}
```

Fatiar (`nums[1:3]`) não copia dados: o novo slice compartilha o array subjacente. Alterar um elemento visível em ambos afeta os dois. Para uma cópia independente, use `copy` ou `slices.Clone` (pacote `slices`, disponível a partir do Go 1.21).

## Maps: dicionários

Um map associa chaves a valores. A chave precisa ser comparável (`string`, números, structs de campos comparáveis), e o valor pode ser qualquer tipo:

```go
estoque := map[string]int{
    "café": 10,
    "chá":  5,
}
estoque["suco"] = 8
delete(estoque, "chá")

qtd, existe := estoque["café"]
if !existe {
    fmt.Println("produto não cadastrado")
}
_ = qtd
```

A consulta com dois retornos é o jeito idiomático de distinguir "valor zero" de "chave ausente". Maps são referências: atribuir um map a outra variável compartilha a mesma estrutura. A ordem de iteração é aleatória de propósito, o que evita que programas dependam dela. Para percorrer:

```go
for nome, quantidade := range estoque {
    fmt.Printf("%s: %d\n", nome, quantidade)
}
```

`range` sobre slice devolve índice e valor; sobre string devolve posição e rune; sobre map devolve chave e valor; sobre channel devolve apenas o valor recebido. Se você só precisa do índice, use `for i := range nums`. Maps não são seguros para escrita concorrente: se várias goroutines escrevem no mesmo map, proteja com `sync.Mutex` ou use `sync.Map` quando o padrão de acesso justificar.
