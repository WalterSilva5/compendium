import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DrawerModule } from 'primeng/drawer';
import { filter } from 'rxjs';
import { CatalogContextService } from '../../core/catalog-context.service';
import { ThemeService } from '../../core/theme.service';
import { TreeResponse } from '../../core/catalog.types';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

interface Breadcrumb {
  label: string;
  link: string;
  queryParams?: Record<string, string>;
}

/**
 * Shell do produto educacional. O menu cobre apenas o acervo e o backup;
 * workspace, notificações e conta não fazem parte do Compendium local-first.
 * O breadcrumb do topo mostra a posição atual na árvore do acervo.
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
        [ariaLabel]="'Tema: ' + themeLabel() + '. Clique para trocar.'"
        [title]="'Tema: ' + themeLabel()"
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
        @if (showContext()) {
          <nav class="context-bar" aria-label="Navegação por posição na árvore">
            @if (parentLink(); as parent) {
              <a
                class="context-back"
                [routerLink]="parent.link"
                [queryParams]="parent.queryParams"
                aria-label="Voltar um nível"
              >
                <i class="pi pi-arrow-left" aria-hidden="true"></i>
              </a>
            }
            <div class="context-crumbs">
              @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                @if (!last) {
                  <a [routerLink]="crumb.link" [queryParams]="crumb.queryParams">{{ crumb.label }}</a>
                  <i class="pi pi-angle-right context-sep" aria-hidden="true"></i>
                } @else {
                  <span class="context-current" aria-current="page">{{ crumb.label }}</span>
                }
              }
            </div>
          </nav>
        }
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
        [label]="themeLabel()"
        [text]="true"
        size="small"
        (onClick)="toggleDark()"
        [title]="'Tema atual: ' + themeLabel() + ' (clique para trocar)'"
      />
    </ng-template>
  `,
})
export class ShellComponent {
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogContextService);
  private readonly theme = inject(ThemeService);

  readonly drawer = signal(false);
  /** Escuro efetivo (manual ou automático por horário). */
  readonly dark = this.theme.dark;
  readonly themeLabel = this.theme.modeLabel;
  private readonly currentUrl = signal(this.router.url);

  readonly breadcrumbs = computed(() =>
    this.buildBreadcrumbs(this.currentUrl(), this.catalog.tree()),
  );
  readonly showContext = computed(() => this.breadcrumbs().length > 1);
  readonly parentLink = computed<Breadcrumb | null>(() => {
    const crumbs = this.breadcrumbs();
    return crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;
  });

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
    this.catalog.load();
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.currentUrl.set(event.urlAfterRedirects));
  }

  toggleDark() {
    this.theme.cycleMode();
  }

  private buildBreadcrumbs(url: string, tree: TreeResponse | null): Breadcrumb[] {
    const parsed = this.router.parseUrl(url);
    const segments = parsed.root.children['primary']?.segments.map((segment) => segment.path) ?? [];
    if (segments[0] !== 'app') return [];

    const query = parsed.queryParams;
    const categoryId = typeof query['category'] === 'string' ? query['category'] : null;
    const courseId = typeof query['course'] === 'string' ? query['course'] : null;

    if (segments[1] === 'tree') {
      const crumbs: Breadcrumb[] = [{ label: 'Árvore de conteúdos', link: '/app/tree' }];
      const category = tree?.categories.find((item) => item.id === categoryId) ?? null;
      if (categoryId) {
        crumbs.push({
          label: category?.label ?? this.titleize(categoryId),
          link: '/app/tree',
          queryParams: { category: categoryId },
        });
      }
      if (categoryId && courseId) {
        const course = category?.courses.find((item) => item.id === courseId) ?? null;
        crumbs.push({
          label: course?.label ?? this.titleize(courseId),
          link: '/app/tree',
          queryParams: { category: categoryId, course: courseId },
        });
      }
      return crumbs;
    }

    if (segments[1] !== 'catalog') return [];

    const categoryKey = segments[2] || null;
    const courseKey = segments[3] || null;
    const lessonKey = segments[4] || null;
    const category = tree?.categories.find((item) => item.id === categoryKey) ?? null;
    const course = category?.courses.find((item) => item.id === courseKey) ?? null;
    const lesson = course?.lessons.find((item) => item.id === lessonKey) ?? null;

    const crumbs: Breadcrumb[] = [{ label: 'Aprender', link: '/app/catalog' }];
    if (categoryKey) {
      crumbs.push({
        label: category?.label ?? this.titleize(categoryKey),
        link: '/app/tree',
        queryParams: { category: categoryKey },
      });
    }
    if (categoryKey && courseKey) {
      crumbs.push({
        label: course?.label ?? this.titleize(courseKey),
        link: `/app/catalog/${categoryKey}/${courseKey}`,
      });
    }
    if (categoryKey && courseKey && lessonKey) {
      crumbs.push({
        label: lesson?.title ?? this.titleize(lessonKey),
        link: `/app/catalog/${categoryKey}/${courseKey}/${lessonKey}`,
      });
    }
    return crumbs;
  }

  private titleize(value: string): string {
    return value
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
}
