---
id: "flutter-widgets"
category: "mobile"
course: "flutter"
emoji: "🧱"
title: "Widgets e layout"
summary: "Compor telas com widgets sem estado e com estado, organizar em colunas e linhas e listar dados com eficiência."
level: "iniciante"
minutes: 9
order: 2
symbol: ""
objectives:
  - "Escolher entre StatelessWidget e StatefulWidget"
  - "Alinhar elementos com Column, Row e Expanded"
  - "Construir listas com ListView.builder"
takeaways:
  - "Widgets são imutáveis; o estado é que muda e dispara a reconstrução"
  - "Column e Row distribuem filhos no eixo principal e alinham no cruzado"
  - "ListView.builder constrói itens sob demanda, essencial para listas longas"
sources:
  - "docs.flutter.dev/ui — BSD-3-Clause (texto autoral)"
  - "api.flutter.dev — BSD-3-Clause (referência da API)"
exercise: {"type":"quiz","question":"Qual método avisa o Flutter que o estado mudou e a interface deve ser reconstruída?","hint":"Ele existe dentro da classe State.","choices":["build","setState","initState"],"answer":"setState","explanation":"setState executa a alteração e agenda uma nova chamada de build com os valores atualizados."}
---

## Tudo é widget

No Flutter, a interface é uma árvore de widgets. Um texto, um espaçamento, um alinhamento, um gesto — cada conceito é um widget. Isso assusta no começo, porque uma tela simples pode ter dez níveis de aninhamento, mas a composição é justamente o que dá flexibilidade: você monta comportamentos complexos juntando peças pequenas e previsíveis.

Widgets são **imutáveis**. Quando algo muda, o Flutter não altera o widget existente: ele chama `build` de novo e compara a nova árvore com a anterior para atualizar apenas o que mudou. Entender isso explica por que guardar valores em campos mutáveis de um widget não funciona como esperado — quem guarda valores mutáveis é o objeto `State`.

## StatelessWidget e StatefulWidget

Um `StatelessWidget` descreve uma interface que depende só dos seus parâmetros. Nada interno muda com o tempo:

```dart
class CartaoPreco extends StatelessWidget {
  const CartaoPreco({super.key, required this.valor});

  final double valor;

  @override
  Widget build(BuildContext context) {
    return Text('R\$ ${valor.toStringAsFixed(2)}');
  }
}
```

Um `StatefulWidget` tem um estado que sobrevive entre reconstruções. O widget em si continua imutável; a classe `State` associada guarda os dados e é criada uma vez:

```dart
class Contador extends StatefulWidget {
  const Contador({super.key});

  @override
  State<Contador> createState() => _ContadorState();
}

class _ContadorState extends State<Contador> {
  int total = 0;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text('Cliques: \$total'),
        ElevatedButton(
          onPressed: () => setState(() => total++),
          child: const Text('Somar'),
        ),
      ],
    );
  }
}
```

O `setState` recebe uma função que altera o estado e agenda uma reconstrução. Sem ele, o valor muda na memória mas a tela não é atualizada.

## Column, Row e espaçamento

`Column` empilha filhos na vertical; `Row`, na horizontal. Os dois têm um **eixo principal** (vertical na Column, horizontal na Row) e um **eixo cruzado**.

```dart
Column(
  mainAxisAlignment: MainAxisAlignment.center,
  crossAxisAlignment: CrossAxisAlignment.start,
  children: const [
    Text('Título'),
    SizedBox(height: 8),
    Text('Descrição'),
  ],
)
```

`mainAxisAlignment` distribui os filhos ao longo do eixo principal (`start`, `center`, `spaceBetween`, `spaceEvenly`). `crossAxisAlignment` alinha no eixo cruzado (`start`, `center`, `stretch`). `SizedBox` cria um espaço fixo — mais explícito que margens espalhadas.

Quando um filho precisa ocupar o espaço restante, use `Expanded`:

```dart
Row(
  children: [
    Expanded(child: Text('Ocupa o que sobrar')),
    Icon(Icons.star),
  ],
)
```

Sem `Expanded`, um texto longo em uma `Row` estoura a largura e o Flutter exibe a faixa amarela e preta de overflow. Esse aviso não é decorativo: significa que conteúdo está sendo cortado. Em telas com recortes e barras do sistema, envolva o conteúdo em `SafeArea` para não desenhar atrás delas.

Para caixas com cor, borda e preenchimento, o widget é o `Container`. Ele combina tamanho, margem, preenchimento e decoração, mas é fácil exagerar:

```dart
Container(
  padding: const EdgeInsets.all(16),
  margin: const EdgeInsets.only(bottom: 12),
  decoration: BoxDecoration(
    color: Colors.white,
    borderRadius: BorderRadius.circular(8),
  ),
  child: const Text('Cartão'),
)
```

Se você só precisa de espaçamento, prefira `Padding` ou `SizedBox`; se precisa só de alinhamento, prefira `Align` ou `Center`. Containers aninhados sem necessidade criam camadas extras de renderização e deixam o código mais difícil de ler.

Cuidado com `Container` sem `child` e sem dimensões: ele tenta ocupar o máximo de espaço que o pai permitir, o que pode gerar resultados inesperados dentro de uma `Column`.

## ListView e listas longas

Para listas curtas, `ListView(children: [...])` funciona. Para listas que podem crescer, use o construtor que cria itens sob demanda:

```dart
ListView.builder(
  itemCount: produtos.length,
  itemBuilder: (context, index) {
    final produto = produtos[index];
    return ListTile(
      title: Text(produto.nome),
      subtitle: Text('R\$ ${produto.preco.toStringAsFixed(2)}'),
    );
  },
)
```

O `builder` é chamado apenas para os itens visíveis, então mil registros custam o mesmo que dez. `ListView.separated` adiciona um separador entre itens sem trabalho extra.

## Composição com critério

Duas regras resolvem a maior parte dos layouts: extraia widgets em classes ou funções quando um trecho passa de algumas linhas, e prefira `const` sempre que possível. Construtores `const` permitem que o Flutter reaproveite subárvores inteiras e não as reconstrua.

Evite também `build` com efeitos colaterais — ele pode ser chamado muitas vezes. Cálculos pesados vão para `initState`, para um `FutureBuilder` ou para uma camada de dados, nunca para o corpo do `build`.
