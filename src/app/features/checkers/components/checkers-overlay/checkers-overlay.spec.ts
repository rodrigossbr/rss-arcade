import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersOverlay } from './checkers-overlay';

describe('CheckersOverlay', () => {
  let fixture: ComponentFixture<CheckersOverlay>;
  let engine: CheckersEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersOverlay],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(CheckersEngineService);
    fixture = TestBed.createComponent(CheckersOverlay);
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.ngOnDestroy();
    localStorage.clear();
  });

  it('should render start overlay in IDLE and start game on button click', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.start-screen h1')?.textContent?.trim()).toBe('DAMAS');

    const startBtn = el.querySelector('.btn-primary') as HTMLButtonElement;
    startBtn.click();
    await fixture.whenStable();

    expect(engine.status()).toBe('PLAYING');
    expect(el.querySelector('.overlay')).toBeNull();
  });

  it('should render game over messages for AI win, AI loss, PvP wins, and draw', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const setStatus = (status: 'GAME_OVER', winner: 'player' | 'opponent' | 'draw') => {
      (engine as unknown as { _status: { set: (v: string) => void } })._status.set(status);
      (engine as unknown as { _winner: { set: (v: string) => void } })._winner.set(winner);
    };

    engine.setMode('ai');
    setStatus('GAME_OVER', 'player');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('VOCÊ VENCEU!');

    setStatus('GAME_OVER', 'opponent');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('IA VENCEU!');

    setStatus('GAME_OVER', 'draw');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('EMPATE!');
    expect(el.querySelector('.game-over-screen p')?.textContent).toContain('40 lances');

    engine.setMode('pvp');
    setStatus('GAME_OVER', 'player');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('CLARAS VENCERAM!');

    setStatus('GAME_OVER', 'opponent');
    await fixture.whenStable();
    expect(el.querySelector('.game-over-screen h2')?.textContent?.trim()).toBe('ESCURAS VENCERAM!');
  });
});
