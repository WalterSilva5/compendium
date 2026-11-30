---
id: "angular-intro"
category: "web"
course: "angular"
emoji: "🅰️"
title: "Angular: aplicação com opinião"
summary: "O que o framework entrega pronto, a anatomia de um componente e o primeiro app rodando."
level: "iniciante"
minutes: 12
order: 1
symbol: ""
objectives:
  - "Explicar o que o Angular decide por você"
  - "Gerar e servir um app com a CLI"
  - "Ler a anatomia de um componente standalone"
takeaways:
  - "Framework = decisões prontas; biblioteca = peças avulsas"
  - "CLI gera, serve e compila; component = TS + template + estilo"
  - "Standalone dispensa NgModule para começar"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Qual a diferença prática entre framework e biblioteca?","hint":"Quem chama quem?","choices":["São sinônimos","No framework, ele chama seu código dentro da estrutura dele; na biblioteca, você chama as funções","Framework é sempre mais lento"],"answer":"No framework, ele chama seu código dentro da estrutura dele; na biblioteca, você chama as funções","explanation":"É a inversão de controle: o Angular define o ciclo de vida e chama seus componentes, serviços e rotas; com uma biblioteca, seu código mantém o comando e só usa as funções dela."}
---

## Opinião como recurso

React entrega peças; Angular entrega a **fábrica**: CLI, roteador, formulários, cliente HTTP e injeção de dependência no mesmo pacote, com convenções para cada um. O preço é curva de aprendizado maior; o ganho é time inteiro escrevendo do mesmo jeito, sem reinventar decisão básica.

## Gerando o primeiro app

```bash
npm install -g @angular/cli
ng new minha-app --standalone
cd minha-app
ng serve
```

Abra `http://localhost:4200`: hot reload recarrega a cada save. A CLI também gera peças (`ng generate component cabecalho`) já no padrão do projeto.

## Anatomia de um componente

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-saudar',
  standalone: true,
  template: `<h1>Olá, {{ nome }}!</h1>`,
})
export class SaudarComponent {
  nome = 'Ana';
}
```

- **`@Component`** — o decorador que marca a classe e carrega metadados.
- **`selector`** — a tag que instancia o componente (`<app-saudar>`).
- **`template`** — a marcação (pode ser arquivo separado via `templateUrl`).
- **`{{ }}`** — interpolação: exibe valores da classe.

No modo **standalone** (padrão atual), o componente se declara sozinho e é listado nos `imports` de quem usa — sem módulo intermediário.

> Próximo passo: templates reativos — binding, eventos e diretivas.
