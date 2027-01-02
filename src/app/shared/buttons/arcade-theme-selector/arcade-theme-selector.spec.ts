import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme/theme-service';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { ArcadeThemeSelector } from './arcade-theme-selector';

describe('ArcadeThemeSelector', () => {
  let component: ArcadeThemeSelector;
  let fixture: ComponentFixture<ArcadeThemeSelector>;
  let themeService: ThemeService;
  let i18n: RssI18nTranslateService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ArcadeThemeSelector],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService);
    i18n = TestBed.inject(RssI18nTranslateService);
    await i18n.setLang('pt');
    fixture = TestBed.createComponent(ArcadeThemeSelector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create, switch themes, and toggle PT/EN language', () => {
    expect(component).toBeTruthy();

    const buttons = fixture.nativeElement.querySelectorAll(
      'button.theme-item',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(3);

    buttons[1].click();
    expect(themeService.getState().current).toBe(ThemeEnum.darkTheme);

    buttons[2].click();
    expect(themeService.getState().current).toBe(ThemeEnum.lightTheme);

    const langBtn = fixture.nativeElement.querySelector('button.lang-btn') as HTMLButtonElement;
    langBtn.click();
    expect(i18n.lang()).toBe('en');

    langBtn.click();
    expect(i18n.lang()).toBe('pt');

    const music = TestBed.inject(ArcadeMusicService);
    const musicBtn = fixture.nativeElement.querySelector('button.music-btn') as HTMLButtonElement;
    expect(music.enabled()).toBe(true);
    musicBtn.click();
    expect(music.enabled()).toBe(false);
    musicBtn.click();
    expect(music.enabled()).toBe(true);
  });
});
