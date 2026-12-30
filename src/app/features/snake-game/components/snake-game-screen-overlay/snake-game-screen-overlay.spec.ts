import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { SnakeGameScreenOverlay } from './snake-game-screen-overlay';

describe('SnakeGameScreenOverlay', () => {
  let component: SnakeGameScreenOverlay;
  let fixture: ComponentFixture<SnakeGameScreenOverlay>;
  let game: SnakeGameEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SnakeGameScreenOverlay],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    game = TestBed.inject(SnakeGameEngineService);
    fixture = TestBed.createComponent(SnakeGameScreenOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    game.stopGame();
    localStorage.clear();
  });

  it('should render IDLE, PAUSED, GAME_OVER, and WON overlays', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.start-screen h1')?.textContent?.trim()).toBe('SNAKE');

    game.status.set('PAUSED');
    await fixture.whenStable();
    expect(el.querySelector('.paused-screen h2')?.textContent?.trim()).toBe('PAUSADO');

    game.status.set('GAME_OVER');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('GAME OVER');

    game.status.set('WON');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('VOCÊ VENCEU!');

    (el.querySelector('.btn-primary') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(game.status()).toBe('PLAYING');
  });
});
