---
id: "angular-servicos"
category: "web"
course: "angular"
emoji: "💉"
title: "Serviços e injeção de dependência"
summary: "Extrair lógica para serviços injetáveis e buscar dados com HttpClient."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Criar um serviço com providedIn root"
  - "Injetar com inject() e usar no componente"
  - "Buscar dados com HttpClient e Observables"
takeaways:
  - "Componente exibe; serviço executa lógica e dados"
  - "providedIn: 'root' = singleton preguiçoso"
  - "HttpClient devolve Observable; async pipe gerencia a inscrição"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"Onde deve morar a chamada HTTP que busca usuários?","hint":"Componente magro, serviço gordo.","choices":["No template","Num serviço injetado no componente","Numa variável global"],"answer":"Num serviço injetado no componente","explanation":"Serviços concentram acesso a dados e regras, testáveis isoladamente; o componente só exibe e delega. Lógica no template não é testável nem reutilizável."}
---

## Magro na tela, gordo no serviço

Componente com `fetch` espalhado é difícil de testar e reutilizar. O padrão Angular: **serviços** (`@Injectable`) fazem o trabalho, componentes exibem e o framework **injeta** as dependências.

```ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SaudacaoService {
  saudar(nome: string): string {
    return `Olá, ${nome}!`;
  }
}
```

`providedIn: 'root'` registra um singleton criado sob demanda — sem configurar provedor em módulo.

## Injetando e usando

```ts
import { Component, inject } from '@angular/core';

@Component({ selector: 'app-demo', standalone: true, template: `<p>{{ msg }}</p>` })
export class DemoComponent {
  private saudacao = inject(SaudacaoService);
  msg = this.saudacao.saudar('Ana');
}
```

`inject()` pede a instância ao framework. Em testes, troca-se por um mock sem tocar no componente.

## Buscando com HttpClient

```ts
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  constructor(private http: HttpClient) {}

  listar() {
    return this.http.get<Usuario[]>('/api/usuarios');
  }
}
```

```html
<ul>
  @for (u of usuarios$ | async; track u.id) {
    <li>{{ u.nome }}</li>
  }
</ul>
```

O retorno é um **Observable** (valor futuro com operadores). O pipe `async` no template inscreve, exibe quando chegar e **cancela sozinho** — sem vazamento de inscrição, o erro mais comum de quem subscreve manualmente e esquece o `unsubscribe`.

> Próximo passo: rotas — navegar entre telas sem recarregar.
