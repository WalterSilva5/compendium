import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// O Compendium é local-first e não tem login: descarta qualquer sessão do app
// antigo (tokens/workspace) antes de iniciar a UI.
try {
  for (const key of [
    'compendium.accessToken',
    'compendium.refreshToken',
    'compendium.tenantId',
    'compendium.user',
  ]) {
    localStorage.removeItem(key);
  }
} catch {
  // localStorage indisponível: segue no modo local.
}

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
