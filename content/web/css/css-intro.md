---
id: "css-intro"
category: "web"
course: "css"
emoji: "🎨"
title: "CSS: o básico"
summary: "Como estilizar uma página com seletores, box model e as regras da cascata."
level: "iniciante"
minutes: 9
order: 1
symbol: ""
objectives:
  - "Aplicar estilos com seletores de tag, classe e id"
  - "Entender o box model e o cálculo de largura dos elementos"
  - "Prever qual regra vence quando duas declarações conflitam"
takeaways:
  - "CSS descreve a apresentação; o HTML descreve a estrutura"
  - "box-sizing: border-box inclui padding e borda na largura"
  - "Especificidade maior vence; no empate, vale a última regra"
sources:
  - "MDN Web Docs — CC-BY-SA 2.5"
  - "W3C CSS Specifications — W3C Document License"
exercise: {"type":"quiz","question":"Qual destes seletores tem a maior especificidade?","hint":"Conte ids, classes e tags em cada um.","choices":[".menu","#menu","nav .menu"],"answer":"#menu","explanation":"Um id vale 100, uma classe vale 10 e uma tag vale 1. Por isso #menu (100) vence nav .menu (11)."}
---

## O que é CSS

CSS (*Cascading Style Sheets*) é a linguagem que descreve **como** o HTML deve aparecer. O HTML informa o que é um título, um parágrafo ou um link; o CSS decide cores, espaçamentos, tamanhos e posição. Manter as duas responsabilidades separadas deixa a página mais fácil de manter: o mesmo arquivo de estilo pode servir a várias páginas.

Uma folha de estilo é uma lista de regras. Cada regra tem um **seletor** e um bloco de **declarações**:

```css
h1 {
  color: #1f2937;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}
```

O seletor `h1` escolhe os elementos; cada declaração é um par `propriedade: valor` terminado por ponto e vírgula. O CSS normalmente entra por um arquivo externo:

```html
<link rel="stylesheet" href="estilo.css">
```

Também é possível escrever estilos numa tag `<style>`, mas o arquivo externo é o padrão em projetos reais porque permite cache e organização.

## Seletores

Os seletores mais usados são o de **tag**, o de **classe** e o de **id**:

```css
p { line-height: 1.6; }          /* todos os parágrafos */
.destaque { color: crimson; }     /* elementos com class="destaque" */
#cabecalho { padding: 1rem; }     /* o elemento com id="cabecalho" */
```

Classes começam com ponto e podem ser reutilizadas em quantos elementos você quiser. Ids começam com cerquilha e devem ser únicos na página. É comum combinar seletores: `nav a` atinge apenas links dentro de um `nav`, e `.card p` atinge parágrafos dentro de um card.

Pseudo-classes descrevem um estado, como `:hover` (ponteiro sobre o elemento) e `:focus` (elemento em foco pelo teclado):

```css
a:hover { text-decoration: underline; }
input:focus { outline: 2px solid #2563eb; }
```

## Box model

Todo elemento visível é uma caixa formada por quatro camadas: **conteúdo**, **padding** (espaço interno), **border** (borda) e **margin** (espaço externo). Por padrão, `width` e `height` medem apenas o conteúdo, então padding e borda aumentam o tamanho final da caixa.

```css
.caixa {
  width: 300px;
  padding: 16px;
  border: 2px solid #cbd5e1;
  margin: 24px;
  box-sizing: border-box;
}
```

Com `box-sizing: border-box`, a largura declarada passa a incluir padding e borda — o elemento continua com 300px, e o conteúdo encolhe. Muitos projetos aplicam isso globalmente:

```css
*, *::before, *::after { box-sizing: border-box; }
```

Margens verticais entre elementos adjacentes podem se sobrepor (o famoso *margin collapse*): prevalece a maior, não a soma. Padding não sofre esse efeito.

## Cascata e especificidade

Quando duas regras atingem o mesmo elemento e a mesma propriedade, o navegador resolve o conflito em etapas. Primeiro considera a **origem** e a importância: estilos do autor vencem os do navegador, e `!important` inverte a ordem. Depois calcula a **especificidade** do seletor, que cresce nesta ordem: tag (1), classe e pseudo-classe (10), id (100). Por último, se o empate continuar, vence a regra declarada **por último** no arquivo.

```css
p { color: gray; }            /* 0,0,1 */
.aviso { color: orange; }     /* 0,1,0 vence a regra de tag */
#alerta { color: red; }       /* 1,0,0 vence as duas */
```

Evite `!important` como solução padrão: ele quebra a cascata e torna o próximo ajuste ainda mais difícil. Prefira seletores simples e classes com nomes claros.

## Na prática

O navegador oferece as ferramentas de desenvolvedor (F12) para inspecionar elementos. Nelas você vê as regras aplicadas, as que foram sobrescritas e o desenho do box model com as quatro camadas. É a forma mais rápida de descobrir por que um estilo não pegou: quase sempre há um seletor mais específico vencendo ou uma propriedade sobrescrita mais abaixo no arquivo.
