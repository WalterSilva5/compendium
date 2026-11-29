---
id: "ts-angular"
category: "web"
course: "typescript"
emoji: "🅰️"
title: "TypeScript no Angular"
summary: "Decorators, signals, serviços tipados e o modo estrito do compilador no dia a dia do Angular."
level: "intermediário"
minutes: 12
order: 3
symbol: ""
objectives:
  - "Entender como decorators conectam classes ao framework"
  - "Usar signal e computed para estado reativo tipado"
  - "Tipar serviços HTTP e aproveitar o strict mode"
takeaways:
  - "Decorators anexam metadados que o Angular lê em tempo de execução"
  - "signal() guarda estado; computed() deriva valores sem estado duplicado"
  - "strictTemplates leva a checagem de tipos para o HTML"
sources:
  - "angular.dev — documentação oficial (MIT)"
  - "typescriptlang.org/docs — documentação oficial (Apache-2.0)"
exercise: {"type":"quiz","question":"O que a função signal() devolve?","hint":"No template você escreve total(), com parênteses.","choices":["Um valor imutável","Uma função que lê o valor atual","Uma Promise"],"answer":"Uma função que lê o valor atual","explanation":"signal() devolve uma função getter; para alterar, use set() ou update(), e computed() acompanha as mudanças."}
---

## O TypeScript que o Angular espera

Um projeto Angular é um projeto TypeScript com decisões extras: o compilador do framework (`ngc`) lê os metadados das classes, o CLI configura o build e o `tsconfig.json` liga verificações específicas de template. Quem vem do JavaScript puro estranha os decorators no começo, mas eles são apenas a forma de dizer ao Angular **o que** cada classe é.

O CLI já cria o projeto com `strict: true` e com os ajustes necessários para decorators. Em projetos antigos, vale conferir o `tsconfig.json` antes de assumir que os recursos mais novos estão disponíveis.

## Decorators como metadados

Um decorator é uma função aplicada a uma classe, propriedade ou parâmetro. Ele não executa a lógica da classe: anexa informação que o framework consulta depois.

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-produto',
  standalone: true,
  template: `<h2>{{ nome }}</h2>`,
})
export class ProdutoComponent {
  nome = 'Teclado';
}
```

`@Component` informa o seletor, o template e se o componente é standalone. `@Injectable` marca um serviço que pode ser injetado; `@Input` e `@Output` declaram a API de comunicação entre componentes. O TypeScript por trás disso é o mesmo: os tipos dos campos continuam valendo dentro da classe.

Em versões mais recentes, entradas e saídas também podem ser declaradas por funções, que trazem melhor inferência:

```ts
import { Component, input, output } from '@angular/core';

@Component({ /* ... */ })
export class ItemComponent {
  produto = input.required<{ id: number; nome: string }>();
  selecionado = output<number>();   // emite o id

  escolher() {
    this.selecionado.emit(this.produto().id);
  }
}
```

## Signals: estado reativo e tipado

Um `signal` é uma caixa de valor que avisa o Angular quando muda. Ele resolve o problema de manter a tela sincronizada sem espalhar estado por vários lugares.

```ts
import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-carrinho',
  standalone: true,
  template: `
    <p>Itens: {{ quantidade() }}</p>
    <p>Total: {{ total() }}</p>
    <button (click)="adicionar()">Adicionar</button>
  `,
})
export class CarrinhoComponent {
  private precoUnitario = 25;
  quantidade = signal(0);
  total = computed(() => this.quantidade() * this.precoUnitario);

  adicionar() {
    this.quantidade.update((n) => n + 1);
  }
}
```

Para ler, chame o signal como função (`quantidade()`). Para escrever, use `set(novoValor)` ou `update(funcao)`. `computed` cria um valor derivado que só recalcula quando uma dependência muda — não há campo `total` para ficar dessincronizado. `effect` serve para reagir a mudanças com efeitos colaterais, como gravar no `localStorage`; use com moderação, porque efeitos dificultam o rastreamento do fluxo.

## Serviços tipados

Serviços concentram acesso a dados e regras compartilhadas. A tipagem começa pelo modelo e chega ao retorno do HTTP:

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Produto {
  id: number;
  nome: string;
  preco: number;
}

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private http = inject(HttpClient);

  listar(): Observable<Produto[]> {
    return this.http.get<Produto[]>('/api/produtos');
  }

  buscar(id: number): Observable<Produto> {
    return this.http.get<Produto>(`/api/produtos/${id}`);
  }
}
```

`http.get<Produto[]>` informa o formato esperado; o componente recebe `Produto[]` em vez de `any`. O tipo não valida o JSON em tempo de execução — se a API devolver algo diferente, o erro aparece só no uso. Em integrações críticas, vale validar a resposta com um schema.

No componente, a injeção também é tipada: `private service = inject(ProdutoService)`. O editor conhece os métodos e os parâmetros, e renomear um campo do modelo revela todos os pontos afetados.

## Strict mode e templates

`strict: true` ativa `strictNullChecks`, `noImplicitAny` e outras verificações. Na prática, obriga a tratar `undefined` antes de acessar propriedades:

```ts
const produto = this.produtos.find((p) => p.id === id);
if (!produto) {
  return;             // sem essa guarda, produto.preco não compila
}
console.log(produto.preco);
```

O Angular acrescenta `strictTemplates` nas opções do compilador de template. Com ele, erros no HTML também são pegos: passar um `number` para uma entrada que espera `string`, acessar uma propriedade inexistente ou esquecer um campo obrigatório deixa de ser surpresa em runtime.

```json
{
  "compilerOptions": { "strict": true },
  "angularCompilerOptions": { "strictTemplates": true }
}
```

Começar estrito é mais barato do que migrar depois. Em código legado, uma estratégia possível é ativar as flags aos poucos, começando por `strictNullChecks`, e corrigir os avisos por módulo — cada aviso corrigido é um bug que deixa de existir.
