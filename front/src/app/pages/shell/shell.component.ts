import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

/**
 * Shell do produto educacional. O menu cobre apenas o acervo e o backup;
 * workspace, notificações e conta não fazem parte do Compendium local-first.
 */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, ButtonModule, DrawerModule],
  template: `
    <header class="topbar">
      <p-button icon="pi pi-bars" [text]="true" (onClick)="drawer.set(true)" ariaLabel="Abrir menu" />
      <div class="logo">Comp<span>endium</span></div>
      <div class="grow"></div>
      <p-button
        [icon]="dark() ? 'pi pi-sun' : 'pi pi-moon'"
        [text]="true"
        (onClick)="toggleDark()"
        ariaLabel="Alternar tema"
      />
    </header>

    <div class="layout">
      <aside class="sidebar desktop">
        <div class="logo">Comp<span>endium</span></div>
        <ng-container *ngTemplateOutlet="navBlock" />
        <div class="spacer"></div>
        <div class="who">Aprendizado offline</div>
      </aside>

      <main class="content">
        <router-outlet />
      </main>
    </div>

    <p-drawer
      [visible]="drawer()"
      (visibleChange)="drawer.set($event)"
      position="left"
      styleClass="mobile-drawer"
    >
      <aside class="sidebar" style="height:100%">
        <div class="logo">Comp<span>endium</span></div>
        <ng-container *ngTemplateOutlet="navBlock" />
        <div class="spacer"></div>
        <div class="who">Aprendizado offline</div>
      </aside>
    </p-drawer>

    <ng-template #navBlock>
      @for (group of navGroups; track group.title) {
        @if (group.title) {
          <div class="nav-group-title">{{ group.title }}</div>
        }
        @for (item of group.items; track item.path) {
          <a [routerLink]="item.path" routerLinkActive="active" (click)="drawer.set(false)">
            <i class="pi {{ item.icon }}"></i> {{ item.label }}
          </a>
        }
      }
      <p-button
        [icon]="dark() ? 'pi pi-sun' : 'pi pi-moon'"
        [label]="dark() ? 'Claro' : 'Escuro'"
        [text]="true"
        size="small"
        (onClick)="toggleDark()"
      />
    </ng-template>
  `,
})
export class ShellComponent {
  readonly drawer = signal(false);
  readonly dark = signal(localStorage.getItem('compendium.theme') !== 'light');

  readonly navGroups: NavGroup[] = [
    {
      title: 'Aprendizado',
      items: [
        { path: '/app/catalog', label: 'Aprender', icon: 'pi-book' },
        { path: '/app/tree', label: 'Árvore de conteúdos', icon: 'pi-sitemap' },
        { path: '/app/progress', label: 'Progresso', icon: 'pi-chart-line' },
        { path: '/app/goals', label: 'Objetivos', icon: 'pi-flag' },
        { path: '/app/study-notes', label: 'Notas de estudo', icon: 'pi-pencil' },
        { path: '/app/tutor', label: 'Tutor IA', icon: 'pi-sparkles' },
      ],
    },
    {
      title: 'Sistema',
      items: [{ path: '/app/backup', label: 'Backup', icon: 'pi-database' }],
    },
  ];

  constructor() {
    this.applyTheme();
  }

  toggleDark() {
    this.dark.update((v) => !v);
    localStorage.setItem('compendium.theme', this.dark() ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    document.documentElement.classList.toggle('app-dark', this.dark());
  }
}
