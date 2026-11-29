---
id: "xpath"
category: "xml"
course: "xslt"
emoji: "🧭"
title: "XPath na prática"
summary: "Como navegar na árvore XML com caminhos, predicados, funções e eixos, evitando as armadilhas de posição."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Montar caminhos absolutos e relativos com atributos e descendentes"
  - "Filtrar nós com predicados e entender o contexto de posição"
  - "Usar funções e eixos para consultas que não cabem em um caminho simples"
takeaways:
  - "// é um atalho para descendant-or-self, não um curinga universal"
  - "Predicado é avaliado no contexto do passo; a posição muda com os parênteses"
  - "Eixos permitem subir, descer e andar entre irmãos sem gambiarra"
sources:
  - "w3.org/TR/xpath — W3C Document License"
  - "w3.org/TR/xpath20 — W3C Document License"
exercise: {"type":"quiz","question":"Em um documento com vários livros, o que //livro[1] retorna?","hint":"O predicado pertence ao passo child::livro, não ao documento inteiro.","choices":["O primeiro livro de cada elemento pai","Sempre o primeiro livro do documento","Todos os livros que têm posição 1"],"answer":"O primeiro livro de cada elemento pai","explanation":"//livro[1] equivale a /descendant-or-self::node()/child::livro[1]. Cada nó de contexto escolhe seu primeiro filho livro. Para pegar o primeiro do documento, use (//livro)[1]."}
---

## A árvore e os caminhos

XPath enxerga o XML como uma árvore de nós: o nó do documento, elementos, atributos, texto, comentários e instruções de processamento. Um caminho é uma sequência de passos que sai de um nó de contexto e chega a outros nós. Se você já usou caminhos de arquivo, a ideia é parecida, com a diferença de que aqui há vários tipos de nó e a ordem importa.

Considere este catálogo:

```xml
<catalogo>
  <livro isbn="1">
    <titulo>Um</titulo>
    <preco>30</preco>
  </livro>
  <livro isbn="2">
    <titulo>Dois</titulo>
    <preco>45</preco>
  </livro>
</catalogo>
```

`/catalogo/livro/titulo` começa na raiz do documento e desce passo a passo. `catalogo/livro` é relativo ao nó atual. `//livro` seleciona todos os descendentes chamados `livro`, e `@isbn` seleciona o atributo. O ponto `.` representa o próprio nó; `..`, o pai; `*`, qualquer elemento filho; `text()`, os nós de texto.

Um erro comum é achar que `//` significa “em qualquer lugar” sem consequência. Na verdade, `//` é abreviação de `/descendant-or-self::node()/`, e isso afeta predicados de posição, como veremos.

## Predicados: filtrar pelo contexto

Predicados ficam entre colchetes e reduzem o conjunto de nós:

```xpath
/catalogo/livro[@isbn = '2']/preco
/catalogo/livro[preco > 40]
/catalogo/livro[1]
/catalogo/livro[last()]
/catalogo/livro[contains(titulo, 'Dois')]
```

Dentro dos colchetes, o contexto é cada nó candidato do passo. Em `livro[preco > 40]`, `preco` é lido como filho do livro que está sendo testado. O predicado pode usar posição (`[1]`, `[last()]`, `[position() < 3]`), atributos, funções e comparações.

A posição é relativa ao conjunto de nós daquele passo. Por isso `//livro[1]` devolve o primeiro filho `livro` de cada pai, e não o primeiro livro do documento. Para pegar o primeiro de todos, agrupe com parênteses: `(//livro)[1]`. A ordem dos predicados também muda o resultado: `livro[@tipo][1]` primeiro filtra por atributo e depois pega o primeiro; `livro[1][@tipo]` pega o primeiro e só o mantém se ele tiver o atributo.

## Funções que resolvem o dia a dia

As funções do XPath 1.0 cobrem boa parte das consultas reais:

```xpath
count(//livro)
sum(//livro/preco)
//livro[starts-with(titulo, 'A')]
//livro[string-length(titulo) > 20]
normalize-space(//autor)
concat('Livro: ', //livro[1]/titulo)
```

`count` conta nós, `sum` soma valores numéricos, `contains` e `starts-with` comparam strings, `normalize-space` remove espaços nas pontas e comprime os internos. `concat` monta texto. Há também `substring-before`, `substring-after`, `translate`, `round`, `floor`, `ceiling`, `not`, `boolean` e `number`.

XPath 1.0 não tem expressões regulares nem `ends-with`; essas funções chegam com a versão 2.0, junto de `matches`, `replace` e `tokenize`. Se o seu processador é XSLT 1.0, não adianta usar sintaxe 2.0: o resultado será erro de expressão, não uma degradação silenciosa.

## Eixos: andar para os lados e para cima

Um eixo define a direção do passo. O padrão é `child`, mas há vários outros:

```xpath
//titulo/ancestor::livro/@isbn
//livro[2]/preceding-sibling::livro[1]/titulo
//livro[1]/following-sibling::livro
//preco/parent::livro
//livro/descendant::titulo
```

`ancestor::` sobe até a raiz; `parent::` dá um passo para cima; `following-sibling::` e `preceding-sibling::` andam entre irmãos; `descendant::` desce por toda a subárvore; `attribute::` é o mesmo que `@`; `self::` testa o próprio nó. `following::` e `preceding::` vão além dos irmãos e percorrem o restante do documento.

Eixos reversos, como `ancestor` e `preceding-sibling`, contam posições a partir do nó mais próximo. Em `ancestor::*[1]`, o primeiro é o pai, não a raiz. Já em `ancestor::*[last()]`, o último é o ancestral mais distante. Entender essa direção evita resultados que parecem certos em documentos pequenos e quebram em documentos reais.

## Testando sem adivinhar

Comece pelo caminho mais específico e confira a contagem antes de montar a transformação:

```bash
xmllint --xpath 'count(//livro)' catalogo.xml
xmllint --xpath '//livro[@isbn="2"]/titulo/text()' catalogo.xml
```

Ferramentas de navegador também aceitam `$x('//livro')` no console, o que ajuda a explorar HTML e XML. Em XSLT, `xsl:message` imprime valores durante a execução e é útil para descobrir por que um `select` não casou.

Namespaces são a outra armadilha. Em XPath 1.0, um nome sem prefixo casa apenas com elementos sem namespace. Se o documento declara `xmlns="urn:loja"`, o caminho `//item` não encontra nada; é preciso registrar um prefixo para `urn:loja` e usar `//loja:item`. Cada ferramenta registra prefixos de um jeito, então leia a documentação antes de culpar a expressão.
