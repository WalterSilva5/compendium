import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { ShellComponent } from './pages/shell/shell.component';

/**
 * Roteamento lazy: o shell + login carregam eager (acordo mínimo), e CADA
 * tela vira um chunk próprio carregado sob demanda. O bundle inicial cai de
 * ~3 MB para poucas centenas de KB — a interface fica leve de verdade.
 *
 * O acervo (catalog/course/lesson/progress/goals/tree/backup) é o coração do
 * Compendium: primeiro grupo de rotas, carregado num clique após o shell.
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
      // ── Acervo (Compendium) ────────────────────────────────────────────────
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
      {
        path: 'study-notes',
        loadComponent: () =>
          import('./pages/study-notes/study-notes.component').then((m) => m.StudyNotesComponent),
      },
      {
        path: 'tutor',
        loadComponent: () => import('./pages/tutor/tutor.component').then((m) => m.TutorComponent),
      },
      {
        path: 'backup',
        loadComponent: () => import('./pages/backup/backup.component').then((m) => m.BackupComponent),
      },
      // ── Investimentos (lazy: só carregam quando clicadas) ─────────────────
      {
        path: 'overview',
        loadComponent: () => import('./pages/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'insights',
        loadComponent: () => import('./pages/insights/insights.component').then((m) => m.InsightsComponent),
      },
      {
        path: 'opportunities',
        loadComponent: () =>
          import('./pages/opportunities/opportunities.component').then((m) => m.OpportunitiesComponent),
      },
      {
        path: 'business',
        loadComponent: () => import('./pages/business/business.component').then((m) => m.BusinessComponent),
      },
      {
        path: 'portfolio',
        loadComponent: () => import('./pages/portfolio/portfolio.component').then((m) => m.PortfolioComponent),
      },
      {
        path: 'tracking',
        loadComponent: () => import('./pages/tracking/tracking.component').then((m) => m.TrackingComponent),
      },
      {
        path: 'seer',
        loadComponent: () => import('./pages/seer/seer.component').then((m) => m.SeerComponent),
      },
      {
        path: 'learning',
        loadComponent: () => import('./pages/learning/learning.component').then((m) => m.LearningComponent),
      },
      {
        path: 'paper',
        loadComponent: () => import('./pages/paper/paper.component').then((m) => m.PaperComponent),
      },
      {
        path: 'teach',
        loadComponent: () => import('./pages/teach/teach.component').then((m) => m.TeachComponent),
      },
      {
        path: 'discovery',
        loadComponent: () => import('./pages/discovery/discovery.component').then((m) => m.DiscoveryComponent),
      },
      {
        path: 'banking',
        loadComponent: () => import('./pages/banking/banking.component').then((m) => m.BankingComponent),
      },
      {
        path: 'finance',
        loadComponent: () => import('./pages/finance/finance.component').then((m) => m.FinanceComponent),
      },
      {
        path: 'whatif',
        loadComponent: () => import('./pages/whatif/whatif.component').then((m) => m.WhatIfComponent),
      },
      {
        path: 'daily',
        loadComponent: () => import('./pages/daily/daily.component').then((m) => m.DailyComponent),
      },
      {
        path: 'analysis',
        loadComponent: () => import('./pages/analysis/analysis.component').then((m) => m.AnalysisComponent),
      },
      {
        path: 'fixed-income',
        loadComponent: () =>
          import('./pages/fixed-income/fixed-income.component').then((m) => m.FixedIncomeComponent),
      },
      {
        path: 'alerts',
        loadComponent: () => import('./pages/alerts/alerts.component').then((m) => m.AlertsComponent),
      },
      {
        path: 'admin',
        loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
      },
      {
        path: 'chat',
        loadComponent: () => import('./pages/chat/chat.component').then((m) => m.ChatComponent),
      },
      {
        path: 'notes',
        loadComponent: () => import('./pages/notes/notes.component').then((m) => m.NotesComponent),
      },
      {
        path: 'memories',
        loadComponent: () => import('./pages/memories/memories.component').then((m) => m.MemoriesComponent),
      },
      {
        path: 'security',
        loadComponent: () => import('./pages/security/security.component').then((m) => m.SecurityComponent),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings.component').then((m) => m.SettingsComponent),
      },
      {
        path: 'prompts',
        loadComponent: () => import('./pages/prompts/prompts.component').then((m) => m.PromptsComponent),
      },
    ],
  },
  { path: '**', redirectTo: 'app/catalog' },
];
