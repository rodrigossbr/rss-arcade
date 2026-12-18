import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme/theme-service';
import { ArcadeThemeSelector } from './arcade-theme-selector';

describe('ArcadeThemeSelector', () => {
  let component: ArcadeThemeSelector;
  let fixture: ComponentFixture<ArcadeThemeSelector>;
  let themeService: ThemeService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ArcadeThemeSelector],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService);
    fixture = TestBed.createComponent(ArcadeThemeSelector);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create and switch themes when clicking theme buttons', () => {
    expect(component).toBeTruthy();

    const buttons = fixture.nativeElement.querySelectorAll(
      'button.theme-item',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(3);

    buttons[1].click();
    expect(themeService.getState().current).toBe(ThemeEnum.darkTheme);

    buttons[2].click();
    expect(themeService.getState().current).toBe(ThemeEnum.lightTheme);
  });
});
