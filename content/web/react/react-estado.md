---
id: "react-estado"
category: "web"
course: "react"
emoji: "🔢"
title: "Estado: telas que reagem"
summary: "Guardar valores com useState, atualizar sem mutação direta e responder a eventos."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Declarar estado com useState"
  - "Atualizar estado a partir de eventos"
  - "Renderizar listas com key"
takeaways:
  - "Mudar estado redesenha o componente"
  - "Nunca altere o estado diretamente; use a função de atualização"
  - "Listas precisam de key estável em cada item"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Por que `contador++` não atualiza a tela, mas `setContador(contador + 1)` sim?","hint":"Quem avisa o React que algo mudou?","choices":["Porque ++ é proibido","Porque só a função de atualização agenda nova renderização","Porque o valor é o mesmo"],"answer":"Porque só a função de atualização agenda nova renderização","explanation":"Mudar a variável direto não avisa ninguém; setContador registra o novo valor e agenda a redesenho do componente com ele."}
---

## Memória do componente

Props vêm de fora e não mudam. Mas um contador, um texto digitado, um item expandido — esses valores **mudam** e pertencem ao componente. É para isso que existe o **estado**:

```jsx
import { useState } from "react";

function Contador() {
  const [valor, setValor] = useState(0);

  return (
    <div>
      <p>Cliques: {valor}</p>
      <button onClick={() => setValor(valor + 1)}>Somar</button>
    </div>
  );
}
```

`useState(0)` declara o estado com valor inicial `0` e devolve o par: o valor atual e a função que o atualiza. Cada clique chama `setValor`, o React redesenha e o parágrafo mostra o novo número.

## A regra de ouro: não mute

É tentador fazer `valor = valor + 1` ou `lista.push(item)` — mas mutação direta **não redesenha**. O estado deve ser tratado como imutável: crie o novo valor e entregue à função de atualização:

```jsx
// errado: muta e não redesenha
itens.push(novo);

// certo: cria um array novo
setItens([...itens, novo]);
```

O `...` espalha os itens antigos num array novo com o acréscimo. O React compara referências: array novo, renderização nova.

## Listas e a key

```jsx
function Lista({ itens }) {
  return (
    <ul>
      {itens.map((item) => (
        <li key={item.id}>{item.nome}</li>
      ))}
    </ul>
  );
}
```

Ao renderizar listas, cada item precisa de uma `key` **estável e única** (o `id`, nunca o índice da posição). A `key` diz ao React qual item é qual quando a lista muda — sem ela, remoções e reordenações bagunçam o estado interno dos itens.

> Próximo passo: efeitos com `useEffect` — buscar dados quando a tela abre.
