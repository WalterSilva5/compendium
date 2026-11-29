---
id: "html-tags"
category: "web"
course: "html"
emoji: "🏷️"
title: "Tags essenciais e semântica"
summary: "Textos, listas, links, imagens e as tags que dão significado à página."
level: "iniciante"
minutes: 10
order: 2
symbol: ""
objectives:
  - "Usar títulos, parágrafos e listas"
  - "Ligar páginas com links e exibir imagens"
  - "Escolher tags semânticas em vez de divs genéricas"
takeaways:
  - "h1 é o título principal; use um por página"
  - "ul/ol criam listas; li é o item"
  - "header, nav, main e footer dão estrutura semântica"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual tag representa o conteúdo principal da página?","hint":"É uma tag semântica de estrutura.","choices":["div","main","section"],"answer":"main","explanation":"main delimita o conteúdo principal; div é genérica e section agrupa uma seção temática."}
---

## Texto

```html
<h1>Título principal</h1>
<h2>Seção</h2>
<p>Um parágrafo com <strong>ênfase</strong> e <em>ênfase fraca</em>.</p>
<ul>
  <li>Item de lista não ordenada</li>
  <li>Outro item</li>
</ul>
<ol>
  <li>Primeiro passo</li>
  <li>Segundo passo</li>
</ol>
```

`h1` a `h6` formam a hierarquia de títulos. Use `h1` uma vez (o assunto da página) e `h2`/`h3` para seções e subseções. `strong` indica importância; `em`, ênfase.

## Links e imagens

```html
<a href="/sobre.html">Sobre</a>
<a href="https://exemplo.com" target="_blank" rel="noopener">Externo</a>
<img src="foto.jpg" alt="Descrição da foto" width="320" />
```

O `alt` não é opcional na prática: ele descreve a imagem para quem usa leitor de tela e aparece se a imagem falhar.

## Estrutura semântica

Em vez de só `<div>`, use tags que descrevem o papel:

```html
<header>cabeçalho</header>
<nav>menu de links</nav>
<main>conteúdo principal</main>
<section>uma seção temática</section>
<article>conteúdo autônomo</article>
<aside>conteúdo lateral</aside>
<footer>rodapé</footer>
```

A semântica melhora acessibilidade, SEO e a leitura do código por outras pessoas.

## Formulários

```html
<form>
  <label for="email">E-mail</label>
  <input id="email" name="email" type="email" required />
  <button type="submit">Enviar</button>
</form>
```

Sempre associe `label` ao `input` pelo `for`/`id`. O `type` correto melhora o teclado no celular e a validação nativa.
