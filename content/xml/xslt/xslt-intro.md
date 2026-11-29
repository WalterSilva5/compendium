---
id: "xslt-intro"
category: "xml"
course: "xslt"
emoji: "🔀"
title: "XSLT: transformando XML"
summary: "Como descrever transformações de XML para HTML ou outro formato com templates, seleção de nós e valores."
level: "intermediário"
minutes: 10
order: 1
symbol: ""
objectives:
  - "Explicar o modelo declarativo do XSLT e o papel da árvore de origem"
  - "Escrever um stylesheet com template raiz, for-each e value-of"
  - "Preferir apply-templates a for-each quando cada nó tem uma regra própria"
takeaways:
  - "XSLT transforma árvore em árvore; o resultado pode ser HTML, texto ou XML"
  - "match escolhe nós; select escolhe o que entra no resultado"
  - "Templates compostos são mais fáceis de manter do que um for-each gigante"
sources:
  - "w3.org/TR/xslt — W3C Document License"
  - "xmlsoft.org/XSLT — licença MIT (libxslt)"
exercise: {"type":"quiz","question":"Qual instrução entrega os nós filhos para que os templates correspondentes sejam aplicados?","hint":"Ela delega o processamento em vez de iterar no próprio template.","choices":["xsl:apply-templates","xsl:value-of","xsl:for-each"],"answer":"xsl:apply-templates","explanation":"apply-templates seleciona nós e procura o template que casa com cada um. for-each também percorre nós, mas mantém o controle no mesmo template."}
---

## Transformar é percorrer uma árvore

XSLT é uma linguagem para transformar documentos XML. Ela recebe uma árvore de origem, percorre os nós e produz uma árvore de resultado, que pode ser serializada como HTML, texto puro ou outro XML. O stylesheet também é um XML: você escreve regras, não uma sequência imperativa de comandos.

A versão 1.0 é de 1999 e continua sendo a mais encontrada em processadores leves, como `libxslt` e `xsltproc`. As versões 2.0 e 3.0 ampliaram a linguagem e o XPath, mas exigem processadores como o Saxon. Se você mantém sistemas antigos, é provável que encontre XSLT 1.0; se está começando um projeto novo com necessidades de agrupamento e funções de string, vale avaliar a 3.0.

## O primeiro stylesheet

Suponha um catálogo com vários `<livro>`. O stylesheet abaixo gera uma lista HTML:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform">

  <xsl:output method="html" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html>
      <body>
        <h1>Catálogo</h1>
        <ul>
          <xsl:for-each select="catalogo/livro">
            <li>
              <xsl:value-of select="titulo"/>
              —
              <xsl:value-of select="autor"/>
            </li>
          </xsl:for-each>
        </ul>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
```

O elemento raiz do stylesheet é `xsl:stylesheet`, e o prefixo `xsl` precisa apontar para `http://www.w3.org/1999/XSL/Transform`. Tudo que não está nesse namespace é um **elemento literal de resultado**: o `<html>` e o `<li>` são copiados para a saída.

`match="/"` casa com o nó do documento, o ponto de entrada. `select="catalogo/livro"` escolhe os livros. `value-of` avalia uma expressão XPath e insere o valor como texto.

Para executar:

```bash
xsltproc catalogo.xsl catalogo.xml > catalogo.html
```

O primeiro argumento é o stylesheet; o segundo, o documento de origem. A saída vai para a saída padrão e pode ser redirecionada.

## Templates mudam o jogo

O `for-each` funciona bem para listas simples, mas mistura a navegação com a apresentação. Em documentos maiores, é melhor dar a cada tipo de nó uma regra própria:

```xml
<xsl:template match="livro">
  <article>
    <h2><xsl:value-of select="titulo"/></h2>
    <p><xsl:apply-templates select="autor"/></p>
  </article>
</xsl:template>

<xsl:template match="autor">
  <span class="autor"><xsl:value-of select="."/></span>
</xsl:template>
```

`apply-templates` seleciona os nós e procura, para cada um, o template com o `match` mais adequado. Isso permite que o mesmo `<autor>` seja tratado de forma diferente em contextos diferentes, usando `mode` para separar variações. O processador já possui regras embutidas: elementos sem template são percorridos, e nós de texto são copiados. É por isso que um stylesheet mínimo consegue reproduzir boa parte do documento.

`call-template` é diferente: chama um template pelo nome, sem depender do nó atual. Use quando a regra é uma função de formatação, não uma reação a um tipo de elemento.

## Valores, atributos e texto

`value-of` devolve o valor textual do primeiro nó selecionado. Em XSLT 1.0, se a expressão casar com vários nós, só o primeiro interessa; para percorrer todos, use `for-each` ou `apply-templates`.

Dentro de elementos literais, chaves permitem calcular atributos:

```xml
<a href="/livro/{@isbn}"><xsl:value-of select="titulo"/></a>
```

A expressão `{@isbn}` é um **template de valor de atributo**. Para criar um atributo cujo nome só é conhecido em tempo de execução, use `xsl:attribute`, que precisa vir antes dos demais filhos do elemento:

```xml
<xsl:attribute name="class">destaque</xsl:attribute>
```

`xsl:text` insere texto literal e ajuda a controlar espaços. `xsl:copy-of` copia um nó inteiro, com filhos e atributos, quando você não quer reescrever a estrutura. E `disable-output-escaping` deve ser evitado: ele desliga a proteção que o XSLT aplica a caracteres especiais e depende do processador.

## Onde XSLT brilha — e onde atrapalha

XSLT é excelente para publicar o mesmo conteúdo em vários formatos, converter XML de um padrão para outro e separar dados de apresentação. Também aparece em pipelines que geram PDF via XSL-FO e em integrações que precisam transformar mensagens sem escrever um programa completo.

Ele não é a melhor escolha para lógica de negócio com estado, acesso a banco ou decisões complexas. Stylesheets grandes ficam difíceis de depurar, e um `for-each` aninhado sem critério vira um emaranhado. Prefira templates pequenos, com `match` claros, e teste com documentos reais, incluindo casos vazios.

Um template útil para começar qualquer transformação é a identidade, que copia tudo:

```xml
<xsl:template match="@*|node()">
  <xsl:copy>
    <xsl:apply-templates select="@*|node()"/>
  </xsl:copy>
</xsl:template>
```

A partir dele, você sobrescreve apenas os nós que precisam mudar. É a base de edições cirúrgicas em XML sem reescrever o documento inteiro.
