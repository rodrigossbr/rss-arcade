import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersControlsHint } from './checkers-controls-hint';

describe('CheckersControlsHint', () => {
  let fixture: ComponentFixture<CheckersControlsHint>;
  let i18n: RssI18nTranslateService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersControlsHint],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    i18n = TestBed.inject(RssI18nTranslateService);
    await i18n.setLang('pt');
    fixture = TestBed.createComponent(CheckersControlsHint);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should render controls and rules hint in PT and EN', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Captura obrigatória');
    expect(el.textContent).toContain('Desfazer');

    await i18n.setLang('en');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(el.textContent).toContain('Mandatory capture');
    expect(el.textContent).toContain('Undo');
  });
});
