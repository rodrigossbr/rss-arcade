import { isDevMode } from '@angular/core';
import { RssI18nTranslateConfig } from '@rssbr/i18n-translate';
import ArcadeEnDictionary from './en.i18n';
import ArcadePtDictionary from './pt.i18n';

export const ARCADE_I18N_CONFIG: Partial<RssI18nTranslateConfig> = {
  defaultLang: 'pt',
  fallbackLang: 'en',
  supportedLangs: ['pt', 'en'],
  storage: 'local',
  storageKey: 'rss-arcade:lang',
  syncTabs: true,
  urlParam: 'lang',
  detectBrowserLang: true,
  updateDocumentLang: true,
  htmlLangMap: {
    pt: 'pt-BR',
    en: 'en',
  },
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: {
    pt: ArcadePtDictionary,
    en: ArcadeEnDictionary,
  },
};
