---
id: "css-responsivo"
category: "web"
course: "css"
emoji: "📱"
title: "Responsivo e mobile-first"
summary: "Adaptar a mesma página a telas de tamanhos diferentes com media queries e unidades flexíveis."
level: "intermediário"
minutes: 10
order: 3
symbol: ""
objectives:
  - "Configurar o viewport e escrever media queries mobile-first"
  - "Escolher unidades relativas para texto e espaçamento"
  - "Tornar imagens e mídia fluidas sem distorção"
takeaways:
  - "Mobile-first significa partir do menor layout e adicionar complexidade com min-width"
  - "rem acompanha a preferência de fonte do usuário; px não"
  - "max-width: 100% e height: auto deixam imagens fluidas"
sources:
  - "MDN Web Docs — CC-BY-SA 2.5"
  - "W3C CSS Specifications — W3C Document License"
exercise: {"type":"quiz","question":"Numa folha mobile-first, qual media query adiciona o layout de duas colunas em telas maiores?","hint":"Pergunte se a regra deve valer a partir de um tamanho ou até ele.","choices":["@media (max-width: 48rem)","@media (min-width: 48rem)","@media (orientation: landscape)"],"answer":"@media (min-width: 48rem)","explanation":"min-width aplica a regra a partir do tamanho indicado, somando camadas ao layout base mobile."}
---

## O viewport manda

Em telas pequenas, o navegador costuma assumir uma largura virtual de cerca de 980px para caber sites antigos. Sem uma instrução contrária, sua página é renderizada como se o celular fosse largo e depois reduzida, deixando o texto minúsculo. A meta tag abaixo informa que a largura do layout deve acompanhar a largura real do dispositivo:

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

Ela fica dentro do `<head>`. `initial-scale=1` mantém a escala inicial em 100%, sem zoom automático. Sem essa linha, media queries de largura podem se comportar de forma inesperada em celulares.

## Mobile-first na prática

Projetar primeiro para a tela pequena força priorizar o conteúdo essencial. O CSS então cresce em camadas: o estilo base serve ao celular, e cada `@media (min-width: ...)` adiciona ajustes para telas maiores.

```css
/* base: uma coluna */
.cards {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}

@media (min-width: 48rem) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 72rem) {
  .cards { grid-template-columns: repeat(3, 1fr); }
}
```

`min-width` significa "a partir deste tamanho". A ordem importa: regras mais amplas vêm depois e sobrescrevem as anteriores quando ambas se aplicam. O caminho inverso, `max-width`, também funciona, mas tende a espalhar exceções e a duplicar estilos — por isso mobile-first é o padrão mais sustentável.

Os pontos de quebra não devem ser copiados de aparelhos específicos. Escolha valores onde o **seu conteúdo** começa a ficar apertado ou sobrar espaço. 48rem (768px) e 72rem (1152px) são começos comuns, não regras universais.

## Unidades relativas

Pixels são absolutos: não acompanham a configuração de acessibilidade do usuário. `rem` é relativo ao tamanho da fonte do elemento raiz (`html`), normalmente 16px. Se o usuário aumenta a fonte padrão do navegador, `2rem` cresce junto.

```css
html { font-size: 100%; }        /* respeita a preferência do navegador */
h1 { font-size: clamp(1.75rem, 4vw, 3rem); }
p  { font-size: 1rem; line-height: 1.6; max-width: 65ch; }
```

`em` é relativo ao `font-size` do próprio elemento ou do pai — útil para padding que acompanha o texto, mas pode compor de forma confusa em elementos aninhados. `%` depende do contexto (largura do pai para `width`, tamanho da fonte para `font-size`). `vw` e `vh` representam 1% da largura e da altura da viewport; use `dvh` em telas móveis quando barras do navegador mudam a altura visível.

`clamp(minimo, preferido, maximo)` limita um valor entre dois extremos e é útil para tipografia fluida. Evite `font-size` em `vw` puro: em telas largas o texto fica gigante e, em telas estreitas, ilegível.

## Imagens e mídia fluidas

Uma imagem com largura fixa maior que a tela provoca rolagem horizontal. A correção clássica vale para imagens, vídeos e iframes:

```css
img, video, iframe {
  max-width: 100%;
  height: auto;
  display: block;
}
```

`max-width: 100%` impede ultrapassar o container; `height: auto` preserva a proporção. Para reservar espaço e evitar saltos de layout, defina `aspect-ratio` ou as dimensões no HTML. Em imagens de conteúdo, `srcset` e `sizes` permitem que o navegador baixe a versão adequada:

```html
<img
  src="foto-800.jpg"
  srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
  sizes="(min-width: 48rem) 50vw, 100vw"
  alt="Descrição da foto">
```

O navegador escolhe a candidata com base na largura da tela e na densidade de pixels. Isso economiza dados em celulares sem sacrificar nitidez em monitores grandes.

## Testar de verdade

O modo responsivo das ferramentas de desenvolvedor permite arrastar a largura e ver o resultado, mas não substitui testar num aparelho real. Verifique se o texto continua legível, se os alvos de toque têm pelo menos 44px e se nada depende de `:hover` para funcionar — no celular não existe ponteiro. Uma página responsiva não é apenas a que "cabe": é a que continua clara e operável em qualquer tamanho.
