import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { ShellComponent } from './pages/shell/shell.component';

/**
 * O Compendium é uma plataforma de aprendizado: o acervo (catálogo, aula,
 * progresso, objetivos, notas, tutor e backup) é a única superfície do app.
 * Cada tela é um chunk lazy; o shell carrega eager.
 *
 * Login/recuperação continuam registrados apenas para o modo com autenticação
 * (AUTH_ENABLED=true). No modo local — o padrão do produto — o guard entra
 * direto no acervo.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'app/catalog' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'forgot',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'reset',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'app',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'catalog' },
      // ── Acervo ──────────────────────────────────────────────────────────
      {
        path: 'catalog',
        loadComponent: () => import('./pages/catalog/catalog.component').then((m) => m.CatalogComponent),
      },
      {
        path: 'catalog/:category/:course',
        loadComponent: () => import('./pages/catalog/course.component').then((m) => m.CourseComponent),
      },
      {
        path: 'catalog/:category/:course/:lessonId',
        loadComponent: () => import('./pages/catalog/lesson.component').then((m) => m.LessonComponent),
      },
      {
        path: 'progress',
        loadComponent: () => import('./pages/catalog/progress.component').then((m) => m.ProgressComponent),
      },
      {
        path: 'goals',
        loadComponent: () => import('./pages/catalog/goals.component').then((m) => m.GoalsComponent),
      },
      {
        path: 'tree',
        loadComponent: () => import('./pages/catalog/tree.component').then((m) => m.TreeComponent),
      },
      // ── Estudo assistido por IA ─────────────────────────────────────────
      {
        path: 'study-notes',
        loadComponent: () =>
          import('./pages/study-notes/study-notes.component').then((m) => m.StudyNotesComponent),
      },
      {
        path: 'tutor',
        loadComponent: () => import('./pages/tutor/tutor.component').then((m) => m.TutorComponent),
      },
      // ── Sistema ─────────────────────────────────────────────────────────
      {
        path: 'backup',
        loadComponent: () => import('./pages/backup/backup.component').then((m) => m.BackupComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'app/catalog' },
];
