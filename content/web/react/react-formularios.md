---
id: "react-formularios"
category: "web"
course: "react"
emoji: "📝"
title: "Formulários controlados"
summary: "Ligar inputs ao estado, validar na digitação e enviar sem recarregar a página."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Criar inputs controlados com value e onChange"
  - "Validar e exibir erros por campo"
  - "Tratar o submit com preventDefault"
takeaways:
  - "Input controlado: o estado é a fonte da verdade"
  - "Valide ao digitar; mostre o erro junto do campo"
  - "onSubmit + preventDefault evita o recarregamento"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que torna um input “controlado” no React?","hint":"Quem manda no valor exibido?","choices":["Ter um id único","Ter value ligado ao estado e onChange atualizando","Estar dentro de um form"],"answer":"Ter value ligado ao estado e onChange atualizando","explanation":"No input controlado, o value vem do estado e cada tecla chama onChange para atualizá-lo — o estado é a fonte da verdade, não o DOM."}
---

## Quem manda no valor?

Num formulário HTML puro, o valor mora no próprio input (o DOM). No React, invertemos: o valor mora no **estado**, e o input só o exibe. É o chamado **input controlado**:

```jsx
function Cadastro() {
  const [nome, setNome] = useState("");

  return (
    <input
      value={nome}
      onChange={(e) => setNome(e.target.value)}
      placeholder="Seu nome"
    />
  );
}
```

Cada tecla dispara `onChange`, que atualiza o estado, que redesenha o input com o novo valor. Parece volta extra, mas compra superpoderes: validar na hora, formatar enquanto digita, desabilitar o botão até tudo estar válido.

## Validando por campo

```jsx
function Cadastro() {
  const [email, setEmail] = useState("");
  const erro = email && !email.includes("@") ? "E-mail inválido" : "";

  return (
    <div>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@exemplo.com"
      />
      {erro && <p className="erro">{erro}</p>}
    </div>
  );
}
```

O erro é **derivado** do estado — calculado a cada renderização, sem estado extra para ele. Só mostre depois que o usuário digitou algo (`email && ...`), para não acusar erro num campo ainda vazio.

## Enviando sem recarregar

```jsx
function Cadastro() {
  const [nome, setNome] = useState("");

  function enviar(e) {
    e.preventDefault();
    if (!nome.trim()) return;
    salvar({ nome });
    setNome("");
  }

  return (
    <form onSubmit={enviar}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <button type="submit">Salvar</button>
    </form>
  );
}
```

O `submit` nativo recarrega a página; `e.preventDefault()` cancela isso e deixa o React cuidar do envio. Depois de salvar, limpar o estado (`setNome("")`) limpa o formulário de graça — outra vantagem de o estado mandar.

> Fim do curso. Para tipar props e estado, veja TypeScript; para estilo, o curso de CSS.
