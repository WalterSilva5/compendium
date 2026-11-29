---
id: "xml-intro"
category: "xml"
course: "xml"
emoji: "🔖"
title: "XML: dados estruturados"
summary: "Como representar informação com elementos e atributos, o que torna um documento bem formado e como um parser lê o arquivo."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Reconhecer elementos, atributos e a estrutura de árvore de um XML"
  - "Distinguir documento bem formado de documento válido"
  - "Escolher entre DOM e SAX ao parsear um arquivo"
takeaways:
  - "XML dá nomes às partes do dado em vez de depender de posição"
  - "Bem formado é sintaxe; válido é conformidade com um esquema"
  - "DOM é cômodo para árvores pequenas; SAX economiza memória em fluxos"
sources:
  - "w3.org/TR/xml — W3C Document License"
  - "docs.python.org/3 — PSF-2.0"
exercise: {"type":"quiz","question":"O que define um documento XML bem formado?","hint":"Pense em regras de sintaxe, não em um esquema de domínio.","choices":["Ter um único elemento raiz, tags balanceadas e atributos entre aspas","Ter um arquivo XSD associado e validado","Usar somente elementos, sem atributos"],"answer":"Ter um único elemento raiz, tags balanceadas e atributos entre aspas","explanation":"Bem formado é uma condição de sintaxe. A validação contra um esquema, como XSD, é uma etapa separada e opcional."}
---

## Por que marcar dados

Texto solto é fácil de ler e difícil de programar. Se um sistema recebe `Dom Casmurro; Machado de Assis; 1899`, cada programa precisa combinar que a primeira posição é o título, a segunda é o autor e a terceira é o ano. XML troca a posição por nomes: a informação passa a carregar a própria estrutura, e o código pergunta por `titulo` em vez de contar ponto e vírgula.

A ideia é simples: você inventa um vocabulário e escreve os dados com ele. Um catálogo usa `<livro>` e `<titulo>`; uma nota fiscal usa `<total>`. Ao contrário do HTML, que tem um conjunto fixo de tags e descreve apresentação, o XML não define quais elementos existem. Quem define é o domínio. Por isso ele aparece em arquivos de configuração, contratos entre sistemas, documentos do Office (um `.docx` é um ZIP cheio de XML) e no SVG.

## Elementos e atributos

```xml
<?xml version="1.0" encoding="UTF-8"?>
<livro isbn="978-85-0000-000-0">
  <titulo>Dom Casmurro</titulo>
  <autor>Machado de Assis</autor>
  <ano>1899</ano>
</livro>
```

A primeira linha é a declaração XML, opcional, que informa versão e codificação. O resto é uma árvore: `<livro>` é a raiz, `<titulo>` e os demais são filhos. Todo elemento aberto precisa ser fechado na ordem inversa, e nomes diferenciam maiúsculas de minúsculas. `<Titulo>` e `<titulo>` são elementos distintos.

Atributos guardam informação simples, sempre entre aspas e sem repetição no mesmo elemento. Não existe regra universal para escolher entre atributo e elemento filho. Na prática, atributos servem bem a identificadores, unidades e metadados curtos (`moeda="BRL"`, `versao="2"`); elementos filhos são melhores para conteúdo que pode se repetir, crescer ou ter estrutura própria.

Caracteres especiais viram entidades: `<` é `&lt;`, `&` é `&amp;` e aspas podem ser `&quot;`. Para blocos de texto que contêm marcação literal, existe `CDATA`:

```xml
<codigo><![CDATA[if (a < b && c > 0) { ... }]]></codigo>
```

Comentários usam `<!-- ... -->`, não podem aparecer antes da declaração XML nem dentro de uma tag.

## O que é um documento bem formado

Bem formado é uma questão de sintaxe. O documento precisa ter exatamente um elemento raiz, tags balanceadas e corretamente aninhadas, atributos com valor entre aspas e sem duplicatas, e apenas entidades declaradas. Isto não é bem formado:

```xml
<pedido>
  <item>Caneta</item>
  <item>Papel
</pedido>
```

O `<item>` de Papel nunca fecha e `</pedido>` aparece no lugar errado. Um parser rígido interrompe nesse ponto e reporta o erro, porque não há árvore coerente para entregar ao programa. Mas bem formado não significa correto em relação ao domínio: `<livro><preco>abc</preco></livro>` pode ser bem formado e ainda assim trazer um preço inválido. Essa segunda camada é a validação, assunto da próxima aula.

## Como um parser lê o documento

Um parser transforma texto em uma árvore de nós. O modelo **DOM** carrega tudo na memória e permite navegar para qualquer lado, o que é cômodo e caro em arquivos grandes. O **SAX** entrega eventos durante a leitura — abriu elemento, veio texto, fechou — e usa pouca memória, mas permite uma única passada. Muitas linguagens oferecem um meio-termo de fluxo, como o StAX no Java.

Em Python, a biblioteca padrão resolve o caso simples:

```python
import xml.etree.ElementTree as ET

raiz = ET.parse("livro.xml").getroot()
print(raiz.get("isbn"))
for capitulo in raiz.findall("capitulo"):
    print(capitulo.get("numero"), capitulo.text)
```

`parse` lê o arquivo, `getroot` entrega a raiz, `get` lê atributos e `findall` seleciona filhos por nome. Se o XML vier de fora e não for confiável, cuidado: alguns parsers resolvem entidades externas e podem buscar arquivos ou URLs. Desative DTDs e entidades externas, ou use uma biblioteca endurecida como `defusedxml`.
