import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssAudio } from '@rssbr/audio';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { provideRssMediaQuery } from '@rssbr/media-query';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRssAudio({
      storageKey: 'rss-arcade:audio',
      syncTabs: true,
    }),
    provideRssI18nTranslate(ARCADE_I18N_CONFIG),
    provideRssMediaQuery({ autoStartBodyMonitoring: true }),
    provideAppInitializer(() => inject(RssI18nTranslateService).init()),
    provideRouter(routes),
  ],
};
