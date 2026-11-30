---
id: "react-intro"
category: "web"
course: "react"
emoji: "⚛️"
title: "React: UI como componentes"
summary: "O que é um componente, como montar a primeira tela e como o JSX mistura marcação e código."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Explicar a ideia de componente"
  - "Criar e aninhar componentes com JSX"
  - "Passar dados com props"
takeaways:
  - "Componente é função que devolve UI"
  - "JSX parece HTML, mas é JavaScript"
  - "Props entram de cima para baixo, do pai para o filho"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que um componente React devolve?","hint":"Pense no que aparece na tela.","choices":["Uma tabela do banco","A descrição da UI em JSX","Um arquivo CSS"],"answer":"A descrição da UI em JSX","explanation":"O componente é uma função que devolve JSX — a descrição do que deve aparecer na tela; o React converte isso em DOM de verdade."}
---

## A página vira peças

Numa página tradicional, o HTML é um documento gigante. No React, a tela é montada de **peças** chamadas componentes: o cabeçalho é um, o cartão de produto é outro, a lista é outro. Cada peça cuida da própria aparência e recebe o que precisa de fora.

## O primeiro componente

```jsx
function Saudacao() {
  return <h1>Olá, mundo!</h1>;
}
```

Um componente é uma função cujo nome começa com maiúscula e que devolve marcação. O `Saudacao` acima renderiza um título. Para usá-lo dentro de outro, escreva como se fosse uma tag:

```jsx
function App() {
  return (
    <div>
      <Saudacao />
      <p>Bem-vindo ao curso.</p>
    </div>
  );
}
```

## JSX: marcação com superpoderes

O `<h1>` dentro do JavaScript se chama **JSX**. Parece HTML, mas permite expressões entre chaves:

```jsx
function Saudacao({ nome }) {
  return <h1>Olá, {nome}!</h1>;
}

<Saudacao nome="Ana" />
```

As chaves executam JavaScript: `{nome}` mostra o valor recebido. E `nome="Ana"` é uma **prop** — o jeito de o componente pai passar dados para o filho. Props só descem: filho não muda a prop que recebeu, apenas usa.

## Regras rápidas do JSX

- Um componente devolve **um** elemento raiz (agrupe com `<div>` ou fragmento `<>`).
- Atributos usam camelCase: `className` em vez de `class`, `onClick` em vez de `onclick`.
- Toda tag precisa fechar, inclusive as sem conteúdo: `<img />`, `<br />`.

> Próximo passo: estado com `useState` — telas que reagem a cliques.
