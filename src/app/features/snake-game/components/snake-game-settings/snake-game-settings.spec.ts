import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { SnakeGameSettings } from './snake-game-settings';

describe('SnakeGameSettings', () => {
  let component: SnakeGameSettings;
  let fixture: ComponentFixture<SnakeGameSettings>;
  let game: SnakeGameEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SnakeGameSettings],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    game = TestBed.inject(SnakeGameEngineService);
    fixture = TestBed.createComponent(SnakeGameSettings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    game.stopGame();
    localStorage.clear();
  });

  it('should toggle wall collision and mute via buttons', async () => {
    expect(component).toBeTruthy();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>(
      'button.btn-toggle',
    );
    expect(buttons).toHaveLength(2);

    buttons[0].click();
    await fixture.whenStable();
    expect(game.hasWallCollision()).toBe(true);
    expect(buttons[0].textContent?.trim()).toBe('Paredes: ON');

    buttons[1].click();
    await fixture.whenStable();
    expect(game.isMuted()).toBe(true);
    expect(buttons[1].textContent?.trim()).toBe('Som: OFF');
  });
});
