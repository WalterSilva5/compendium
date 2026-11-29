---
id: "xml-namespaces"
category: "xml"
course: "xml"
emoji: "🏷️"
title: "Namespaces e validação"
summary: "Como evitar colisões de nomes com xmlns, interpretar prefixos e validar documentos contra um esquema XSD."
level: "intermediário"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Explicar o que um namespace identifica e por que a URI não precisa ser acessível"
  - "Aplicar namespace padrão e prefixos sem se confundir com atributos"
  - "Validar um documento com XSD e decidir quando essa etapa vale a pena"
takeaways:
  - "O namespace é identificado pela URI; o prefixo é apenas um apelido local"
  - "Namespace padrão vale para elementos, não para atributos sem prefixo"
  - "Valide na fronteira de confiança, não em toda leitura interna"
sources:
  - "w3.org/TR/xml-names — W3C Document License"
  - "w3.org/TR/xmlschema-1 — W3C Document License"
exercise: {"type":"quiz","question":"Em <pedido xmlns=\"urn:loja\" moeda=\"BRL\">, a qual namespace pertence o atributo moeda?","hint":"O namespace padrão não alcança atributos sem prefixo.","choices":["urn:loja","Nenhum namespace","urn:atributo"],"answer":"Nenhum namespace","explanation":"O xmlns sem prefixo vale para o elemento e seus descendentes, mas atributos sem prefixo ficam sem namespace mesmo quando o elemento tem um namespace padrão."}
---

## O problema que o namespace resolve

Imagine juntar em um único documento o catálogo de uma livraria e o estoque de uma loja. Os dois usam `<titulo>`: em um caso é o título do livro, no outro é o título da oferta. Sem mais informação, um programa não consegue saber qual é qual, e a colisão só aparece quando alguém lê o campo errado.

Um **namespace** dá um nome global a um vocabulário. Ele é identificado por uma URI, como `urn:exemplo:livraria` ou `https://exemplo.com/schema/loja`. A URI funciona como identificador, não como endereço: o parser não precisa baixar nada para reconhecer o namespace. Usar uma URL é só uma convenção para reduzir a chance de duas pessoas escolherem o mesmo nome.

```xml
<catalogo xmlns="urn:exemplo:livraria">
  <livro>
    <titulo>Dom Casmurro</titulo>
    <preco moeda="BRL">39.90</preco>
  </livro>
</catalogo>
```

O `xmlns` sem prefixo declara o **namespace padrão**. Ele vale para o elemento onde aparece e para todos os descendentes que não tenham outro namespace declarado. O detalhe que derruba muita gente: o namespace padrão não se aplica a atributos. No exemplo, `moeda` está em nenhum namespace, e não em `urn:exemplo:livraria`.

## Prefixos

Quando o documento mistura vocabulários, os prefixos deixam o código legível:

```xml
<pedido xmlns:loja="urn:exemplo:loja"
        xmlns:cli="urn:exemplo:cliente">
  <loja:item loja:sku="A-1">Caneta</loja:item>
  <cli:nome>Ana</cli:nome>
</pedido>
```

`loja` e `cli` são apelidos locais. O nome completo de um elemento é a combinação da URI com o nome local; por isso, dois prefixos diferentes que apontam para a mesma URI produzem o mesmo nome. O prefixo só existe naquele documento: quem processa o XML deve comparar URIs, nunca strings de prefixo.

O escopo do prefixo começa no elemento que o declara e alcança os descendentes, podendo ser redefinido no meio do caminho. Para limpar um namespace padrão herdado, use `xmlns=""`. O prefixo `xml` é reservado e já vem ligado a `http://www.w3.org/XML/1998/namespace`; não o declare para outra URI.

## XSD: descrevendo o que é permitido

Um **XML Schema** (XSD) é escrito em XML e descreve nomes, tipos, ordem e quantidade de elementos e atributos. Ele consegue expressar coisas que o DTD não expressa bem, como `xs:decimal`, datas e intervalos de ocorrência.

```xml
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema"
           xmlns:loja="urn:exemplo:loja"
           targetNamespace="urn:exemplo:loja"
           elementFormDefault="qualified">

  <xs:simpleType name="Moeda">
    <xs:restriction base="xs:string">
      <xs:enumeration value="BRL"/>
      <xs:enumeration value="USD"/>
    </xs:restriction>
  </xs:simpleType>

  <xs:element name="item">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="nome" type="xs:string"/>
        <xs:element name="preco" type="xs:decimal"/>
      </xs:sequence>
      <xs:attribute name="sku" type="xs:string" use="required"/>
      <xs:attribute name="moeda" type="loja:Moeda"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
```

`targetNamespace` diz a que namespace o esquema pertence. `elementFormDefault="qualified"` faz os elementos declarados localmente herdarem esse namespace; atributos continuam sem namespace por padrão. `use="required"` torna o atributo obrigatório, e a enumeração limita os valores aceitos.

Existem alternativas. O **DTD** é mais antigo, tem sintaxe própria e não entende tipos modernos. O **RELAX NG** é mais simples de ler. O **Schematron** não descreve estrutura: escreve regras no estilo “todo pedido acima de mil reais precisa de aprovação”. Não é raro combinar XSD para a forma e Schematron para as regras de negócio.

Um documento que segue esse esquema:

```xml
<item xmlns="urn:exemplo:loja" sku="A-1" moeda="BRL">
  <nome>Caneta</nome>
  <preco>4.50</preco>
</item>
```

## Quando validar

Validar custa tempo e memória, então vale escolher bem a fronteira. Faça isso quando o arquivo chega de terceiros, quando uma configuração é publicada, quando um contrato precisa ser garantido antes de entrar em produção ou quando você gera um documento que outro time consome. Dentro do seu próprio processo, depois de já ter validado na entrada, repetir a validação a cada função costuma ser desperdício.

Com `xmllint`, a verificação é direta:

```bash
xmllint --noout --schema loja.xsd pedido.xml
```

O comando não imprime o documento; apenas confere e devolve código de saída zero quando está tudo certo. Em caso de erro, a mensagem traz linha e coluna. O atributo `xsi:schemaLocation` no documento é apenas uma dica para ferramentas: ele não obriga ninguém a validar e não prova conformidade.

Validação também não substitui regras de negócio. Um XSD pode garantir que `preco` é decimal, mas não que o desconto é razoável ou que o cliente existe. E lembre-se de que validar não protege contra expansão de entidades maliciosas; configure o parser para recusar DTDs externos quando a origem não for confiável.
