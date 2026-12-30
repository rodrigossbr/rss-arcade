import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';
import { provideRssAudio } from '@rssbr/audio';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRssAudio({
      storageKey: 'rss-arcade:audio',
      syncTabs: true,
    }),
    provideAppInitializer(() => {
      inject(I18nService);
    }),
    provideRouter(routes),
  ],
};
