import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { JunglePitEngineService } from '../../services/engine/jungle-pit-engine.service';
import { JunglePitBoard } from './jungle-pit-board';

describe('JunglePitBoard', () => {
  let fixture: ComponentFixture<JunglePitBoard>;
  let engine: JunglePitEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [JunglePitBoard],
      providers: [provideRouter([]), provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(JunglePitEngineService);
    fixture = TestBed.createComponent(JunglePitBoard);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    localStorage.clear();
  });

  it('should render HUD, canvas, 10-stage picker, overlays, and virtual controls', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('canvas.game-canvas')).toBeTruthy();
    expect(el.textContent).toContain('JUNGLE PIT');
    expect(el.querySelectorAll('.stage-chip')).toHaveLength(10);

    const diffButtons = Array.from(el.querySelectorAll('.diff-chip')) as HTMLButtonElement[];
    expect(diffButtons).toHaveLength(3);
    diffButtons[2].click();
    fixture.detectChanges();
    expect(engine.difficulty()).toBe('hard');
    expect(diffButtons[2].textContent?.trim()).toBe('Difícil');

    // Start stage 1
    el.querySelector<HTMLButtonElement>('.btn-neon')?.click();
    fixture.detectChanges();
    expect(engine.status()).toBe('playing');

    // Gamepad host is mounted and reacts to virtual inputs
    expect(el.querySelector('app-arcade-touch-gamepad')).toBeTruthy();
    engine.setVirtualInput('jump', true);
    engine.setVirtualInput('jump', false);

    // Pause overlay
    engine.togglePause();
    fixture.detectChanges();
    expect(el.textContent).toContain('PAUSADO');

    // Stage clear overlay
    engine.status.set('stage-clear');
    fixture.detectChanges();
    expect(el.textContent).toContain('FASE CONCLUÍDA!');

    // Game over overlay
    engine.status.set('game-over');
    fixture.detectChanges();
    expect(el.textContent).toContain('FIM DE EXPEDIÇÃO');

    // Victory overlay
    engine.status.set('victory');
    fixture.detectChanges();
    expect(el.textContent).toContain('TEMPLO CONQUISTADO!');
  });
});
