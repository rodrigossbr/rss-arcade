import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '@core/i18n/i18n.service';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme/theme-service';
import { ArcadeThemeSelector } from './arcade-theme-selector';

describe('ArcadeThemeSelector', () => {
  let component: ArcadeThemeSelector;
  let fixture: ComponentFixture<ArcadeThemeSelector>;
  let themeService: ThemeService;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ArcadeThemeSelector],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService);
    i18n = TestBed.inject(I18nService);
    i18n.setLang('pt');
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
  });
});
