---
id: "angular-templates"
category: "web"
course: "angular"
emoji: "🖼️"
title: "Templates: binding e diretivas"
summary: "Exibir dados, reagir a eventos, repetir listas e condicionar blocos no template."
level: "iniciante"
minutes: 12
order: 2
symbol: ""
objectives:
  - "Usar interpolação, property e event binding"
  - "Repetir listas com @for e condicionar com @if"
  - "Aplicar two-way binding com ngModel"
takeaways:
  - "{{ }} mostra; [prop] configura; (evento) reage"
  - "@for exige track; @if troca blocos inteiros"
  - "[(ngModel)] sincroniza input e variável nos dois sentidos"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que `[(ngModel)]=\"nome\"` faz?","hint":"Caixa de banana: parêntese dentro de colchete.","choices":["Só exibe o valor","Sincroniza input e variável nos dois sentidos","Só valida o campo"],"answer":"Sincroniza input e variável nos dois sentidos","explanation":"O two-way binding combina property binding (exibe) com event binding (atualiza): digitou, atualiza a variável; mudou a variável, atualiza o input."}
---

## Três sintaxes, três direções

```html
<p>{{ titulo }}</p>                    <!-- classe → tela -->
<img [src]="url" />                    <!-- classe → atributo -->
<button (click)="salvar()">Salvar</button>  <!-- tela → classe -->
```

- **Interpolação** `{{ }}` exibe valores.
- **Property binding** `[src]` configura atributos/propriedades a partir da classe.
- **Event binding** `(click)` chama métodos em resposta ao usuário.

## Repetindo e condicionando

```html
@if (carregando) {
  <p>Carregando…</p>
} @else {
  <ul>
    @for (u of usuarios; track u.id) {
      <li>{{ u.nome }}</li>
    }
  </ul>
}
```

A sintaxe de **blocos** (`@if`, `@for`, `@empty`) substitui as diretivas antigas com `*`. O `track u.id` diz ao Angular como identificar cada item — mesma função da `key` do React, sem ela a lista pode redesenhar errado.

## Two-way binding

```html
<input [(ngModel)]="nome" placeholder="Seu nome" />
<p>Olá, {{ nome }}!</p>
```

Precisa importar `FormsModule` no componente. Para formulários simples é imbatível; para validações complexas, o próximo nível são os **Reactive Forms** (controles explícitos no TypeScript).

> Próximo passo: serviços e injeção de dependência.
