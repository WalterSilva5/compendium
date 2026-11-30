import { Routes } from '@angular/router';
import { ShellComponent } from './pages/shell/shell.component';

/**
 * O Compendium é uma plataforma de aprendizado: o acervo (catálogo, aula,
 * progresso, objetivos, notas, tutor e backup) é a única superfície do app.
 * Cada tela é um chunk lazy; o shell carrega eager.
 *
 * O produto é local-first e não tem tela de login: a raiz e qualquer rota
 * desconhecida caem direto no acervo.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'app/catalog' },
  {
    path: 'app',
    component: ShellComponent,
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
