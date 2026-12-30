import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersHud } from './checkers-hud';

describe('CheckersHud', () => {
  let fixture: ComponentFixture<CheckersHud>;
  let engine: CheckersEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersHud],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(CheckersEngineService);
    fixture = TestBed.createComponent(CheckersHud);
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.ngOnDestroy();
    localStorage.clear();
  });

  it('should display turn labels across game states and modes', async () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('PRONTO');
    expect(el.textContent).toContain('IA');

    engine.startGame();
    await fixture.whenStable();
    expect(el.textContent).toContain('SUA VEZ');

    // Simula IA pensando
    (engine as unknown as { _isAiThinking: { set: (v: boolean) => void } })._isAiThinking.set(true);
    await fixture.whenStable();
    expect(el.textContent).toContain('IA PENSANDO...');
    (engine as unknown as { _isAiThinking: { set: (v: boolean) => void } })._isAiThinking.set(
      false,
    );

    // Simula modo PvP na vez do jogador 2
    engine.setMode('pvp');
    (engine as unknown as { _currentTurn: { set: (v: string) => void } })._currentTurn.set(
      'opponent',
    );
    await fixture.whenStable();
    expect(el.textContent).toContain('JOGADOR 2');
    expect(el.textContent).toContain('VEZ P2');

    // Simula captura obrigatória tanto para jogador 1 quanto jogador 2
    const captureBoard = Array.from({ length: 8 }, () =>
      Array.from({ length: 8 }, () => null),
    ) as ({ id: number; color: 'player' | 'opponent'; isKing: boolean } | null)[][];
    captureBoard[4][3] = { id: 1, color: 'player', isKing: false };
    captureBoard[3][4] = { id: 2, color: 'opponent', isKing: false };
    (engine as unknown as { _board: { set: (b: unknown) => void } })._board.set(captureBoard);
    await fixture.whenStable();
    expect(el.textContent).toContain('CAPTURA P2!');

    (engine as unknown as { _currentTurn: { set: (v: string) => void } })._currentTurn.set(
      'player',
    );
    await fixture.whenStable();
    expect(el.textContent).toContain('CAPTURA!');

    // Simula GAME_OVER
    (engine as unknown as { _status: { set: (v: string) => void } })._status.set('GAME_OVER');
    await fixture.whenStable();
    expect(el.textContent).toContain('FIM');
  });
});
