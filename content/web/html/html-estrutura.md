---
id: "html-estrutura"
category: "web"
course: "html"
emoji: "📄"
title: "Anatomia de uma página HTML"
summary: "O esqueleto de todo documento: doctype, html, head e body."
level: "iniciante"
minutes: 8
order: 1
symbol: ""
objectives:
  - "Reconhecer a estrutura mínima de um documento"
  - "Diferenciar head (metadados) de body (conteúdo visível)"
  - "Abrir e validar a página no navegador"
takeaways:
  - "O doctype avisa o navegador que é HTML5"
  - "head carrega metadados; body carrega o que aparece"
  - "Tag, atributo e conteúdo formam um elemento"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Em qual elemento ficam o título da aba e os metadados?","hint":"Não é o body.","choices":["head","body","main"],"answer":"head","explanation":"O head guarda metadados (title, meta, links); o body guarda o conteúdo visível."}
---

## A estrutura mínima

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Minha página</title>
  </head>
  <body>
    <h1>Olá, web!</h1>
  </body>
</html>
```

O `<!doctype html>` diz ao navegador que o documento é HTML5. O elemento `<html>` envolve tudo e o `lang` informa o idioma (importante para leitores de tela e buscadores).

## head vs body

O `<head>` não aparece na página: ele carrega **metadados** — o título da aba (`<title>`), a codificação (`charset`), o comportamento em celular (`viewport`) e links para CSS. O `<body>` é o conteúdo visível: títulos, parágrafos, imagens, botões.

## Elementos, tags e atributos

```html
<a href="https://exemplo.com" target="_blank">Visitar</a>
```

- `<a>` é a **tag** (abre) e `</a>` fecha.
- `href` e `target` são **atributos**.
- "Visitar" é o **conteúdo**.

Elementos vazios (como `<img>` e `<meta>`) não têm fechamento. A maioria tem.

## Abrindo no navegador

Salve o arquivo como `index.html` e abra com dois cliques ou pelo endereço `file:///caminho/index.html`. Para um servidor local simples, `python3 -m http.server` na pasta do arquivo serve a página em `http://localhost:8000`.
