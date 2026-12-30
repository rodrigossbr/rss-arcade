import { TestBed } from '@angular/core/testing';
import {
  provideRssI18nTranslate,
  RssI18nTranslateService,
  RssI18nTranslateUtils,
} from '@rssbr/i18n-translate';
import { ARCADE_I18N_CONFIG } from './arcade-i18n.config';
import ArcadeEnDictionary from './en.i18n';
import ArcadePtDictionary from './pt.i18n';

describe('Arcade i18n (@rssbr/i18n-translate)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  it('should guarantee 100% dictionary integrity between PT and EN', () => {
    expect(() => {
      RssI18nTranslateUtils.assertIntegrity(
        {
          pt: ArcadePtDictionary,
          en: ArcadeEnDictionary,
        },
        'pt',
      );
    }).not.toThrow();
  });

  it('should honor ?lang=en URL query param, toggle languages, and update <html lang>', async () => {
    window.history.replaceState(null, '', '/?lang=en');
    TestBed.configureTestingModule({
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    });

    const i18n = TestBed.inject(RssI18nTranslateService);
    TestBed.tick();
    expect(i18n.lang()).toBe('en');
    expect(i18n.t('home.playNow')).toBe('PLAY NOW');
    expect(document.documentElement.lang).toBe('en');

    await i18n.toggleLang('pt', 'en');
    TestBed.tick();
    expect(i18n.lang()).toBe('pt');
    expect(i18n.t('home.playNow')).toBe('JOGAR AGORA');
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});
