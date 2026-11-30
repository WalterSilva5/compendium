---
id: "react-efeitos"
category: "web"
course: "react"
emoji: "🌐"
title: "Efeitos: buscando dados"
summary: "Sincronizar com o mundo externo via useEffect: buscar API, array de dependências e limpeza."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Buscar dados quando o componente monta"
  - "Controlar reexecuções com o array de dependências"
  - "Evitar loops e vazamentos com limpeza"
takeaways:
  - "useEffect roda depois da renderização"
  - "Array vazio = roda uma vez; sem array = roda sempre"
  - "Toda inscrição/intervalo precisa de limpeza no retorno"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que acontece com useEffect sem array de dependências?","hint":"Ele roda após cada renderização — e buscar dados muda o estado.","choices":["Roda uma vez só","Roda após cada renderização, podendo gerar loop","Nunca roda"],"answer":"Roda após cada renderização, podendo gerar loop","explanation":"Sem o array, o efeito executa depois de toda renderização; se ele atualiza estado, dispara outra renderização — e o ciclo se repete."}
---

## O componente e o mundo lá fora

Estado e props vivem dentro do React. Mas buscar uma API, ligar um timer ou subscrever um evento são ações **externas** — efeitos colaterais. O lugar delas é o `useEffect`, que roda **depois** da renderização:

```jsx
import { useEffect, useState } from "react";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    fetch("https://api.exemplo.com/usuarios")
      .then((res) => res.json())
      .then((dados) => {
        setUsuarios(dados);
        setCarregando(false);
      });
  }, []);

  if (carregando) return <p>Carregando…</p>;
  return (
    <ul>
      {usuarios.map((u) => (
        <li key={u.id}>{u.nome}</li>
      ))}
    </ul>
  );
}
```

Note os três estados da tela: carregando, lista e (num app real) erro. Tratar os três é o que separa um exemplo de um componente de verdade.

## O array de dependências

O segundo argumento do `useEffect` diz **quando** reexecutar:

- `[]` (vazio) — roda **uma vez**, na montagem. Ideal para a busca inicial.
- `[busca]` — roda na montagem **e** sempre que `busca` mudar. Ideal para refazer a busca quando o filtro muda.
- ausente — roda **após cada renderização**. Quase nunca é o que você quer.

## Limpeza: o return do efeito

Se o efeito cria algo que sobrevive à renderização — intervalo, inscrição, conexão — ele deve desfazer na saída, devolvendo uma função:

```jsx
useEffect(() => {
  const timer = setInterval(atualizarHora, 1000);
  return () => clearInterval(timer);
}, []);
```

Sem a limpeza, cada remontagem empilha um timer novo: a página fica lenta e responde várias vezes ao mesmo evento. Efeito que aloca, limpa.

> Próximo passo: formulários controlados — inputs ligados ao estado.
