import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '@core/i18n/i18n.service';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';
import { SnakeGameSettings } from './snake-game-settings';

describe('SnakeGameSettings', () => {
  let component: SnakeGameSettings;
  let fixture: ComponentFixture<SnakeGameSettings>;
  let game: SnakeGameEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SnakeGameSettings],
    }).compileComponents();

    TestBed.inject(I18nService).setLang('pt');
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
