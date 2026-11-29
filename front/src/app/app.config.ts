import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { NGX_ECHARTS_CONFIG } from 'ngx-echarts';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth.interceptor';

// No desktop o sidecar serve a UI em 127.0.0.1:9778. O service worker do PWA
// pode manter o app shell anterior em cache e esconder uma atualização; nesse
// modo ele é desregistrado e o PWA fica desativado (o cache offline é do app
// web, não do shell desktop).
const isDesktopSidecar =
  typeof window !== 'undefined' && window.location.port === '9778';

if (isDesktopSidecar && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    if (!registrations.length) return;
    Promise.all(registrations.map((registration) => registration.unregister())).then(() => {
      if (!sessionStorage.getItem('compendium.sw-reset')) {
        sessionStorage.setItem('compendium.sw-reset', '1');
        window.location.reload();
      }
    });
  });
}

/**
 * ECharts é o maior peso do bundle (~900 KB) e o acervo quase não usa gráfico:
 * em vez de importar a lib inteira no boot, ela entra por dynamic import
 * APENAS quando o primeiro gráfico aparece (NGX_ECHARTS_CONFIG aceita uma
 * função que resolve a lib). Bundle inicial leve de verdade.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: Aura,
        options: { darkModeSelector: '.app-dark' },
      },
    }),
    {
      provide: NGX_ECHARTS_CONFIG,
      useFactory: () => ({
        echarts: () => import('echarts'),
      }),
    },
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode() && !isDesktopSidecar,
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
