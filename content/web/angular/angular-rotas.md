---
id: "angular-rotas"
category: "web"
course: "angular"
emoji: "🧭"
title: "Rotas: navegar sem recarregar"
summary: "Mapear URLs a componentes, navegar com routerLink e ler parâmetros de rota."
level: "intermediário"
minutes: 12
order: 4
symbol: ""
objectives:
  - "Declarar rotas com componentes e redirect"
  - "Navegar pelo template e pelo código"
  - "Ler parâmetros e proteger rotas com guard"
takeaways:
  - "Routes = mapa URL → componente; router-outlet = palco"
  - "routerLink navega; navigate() decide em código"
  - "Guard barra acesso antes de renderizar"
sources:
  - "conteúdo autoral do Compendium"
exercise: {"type":"quiz","question":"O que o router-outlet faz?","hint":"É o palco onde algo aparece.","choices":["Lista todas as rotas","Marca onde o componente da rota ativa é renderizado","Redireciona para login sempre"],"answer":"Marca onde o componente da rota ativa é renderizado","explanation":"O router-outlet é o placeholder: ao navegar, o roteador instancia o componente da rota e o exibe ali, sem recarregar a página."}
---

## O mapa da aplicação

```ts
import { Routes } from '@angular/router';
import { CatalogComponent } from './catalog/catalog.component';
import { LessonComponent } from './lesson/lesson.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalog' },
  { path: 'catalog', component: CatalogComponent },
  { path: 'catalog/:id', component: LessonComponent },
  { path: '**', redirectTo: 'catalog' },
];
```

`pathMatch: 'full'` no redirect da raiz evita matches parciais; `'**'` é o coringa 404. O `:id` marca parâmetro — `/catalog/py-intro` entrega `py-intro` ao componente.

## Navegando

```html
<a routerLink="/catalog" routerLinkActive="active">Catálogo</a>
<a [routerLink]="['/catalog', aula.id]">{{ aula.titulo }}</a>
```

```ts
constructor(private router: Router) {}
abrir(id: string) {
  this.router.navigate(['/catalog', id]);
}
```

No template, `routerLink` (com `routerLinkActive` para destacar a rota atual); no código, `navigate()` quando a decisão é programática (após salvar, após login).

## Lendo parâmetros e guardando rotas

```ts
import { ActivatedRoute } from '@angular/router';

export class LessonComponent {
  id = inject(ActivatedRoute).snapshot.paramMap.get('id');
}
```

E para barrar acesso — rota de admin, por exemplo — um **guard** decide antes de renderizar:

```ts
export const authGuard: CanActivateFn = () => {
  return temSessao() ? true : router.createUrlTree(['/login']);
};
```

Guardado na rota (`canActivate: [authGuard]`), ele redireciona em vez de exibir. É o mesmo padrão deste próprio Compendium.

> Fim do curso. Com componentes, serviços e rotas, você monta SPAs completas — o próximo nível é estado global e testes.
