import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { RiverStrikeOverlay } from './river-strike-overlay';

describe('RiverStrikeOverlay', () => {
  let component: RiverStrikeOverlay;
  let fixture: ComponentFixture<RiverStrikeOverlay>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RiverStrikeOverlay],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikeOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
    localStorage.clear();
  });

  it('should render IDLE, STAGE_CLEAR, GAME_OVER (fuel vs collision), VICTORY, and toggle sound', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.title-neon')?.textContent?.trim()).toBe('RIVER STRIKE');
    expect(el.querySelectorAll('.stage-chip')).toHaveLength(10);

    const diffButtons = Array.from(el.querySelectorAll('.diff-chip')) as HTMLButtonElement[];
    expect(diffButtons).toHaveLength(3);
    diffButtons[2].click();
    await fixture.whenStable();
    expect(engine.difficulty()).toBe('hard');
    expect(diffButtons[2].textContent?.trim()).toBe('Difícil');

    const soundBtn = el.querySelector('.btn-sound') as HTMLButtonElement;
    soundBtn.click();
    await fixture.whenStable();
    expect(engine.isMuted()).toBe(true);

    engine.status.set('STAGE_CLEAR');
    engine.lastStageBonus.set(950);
    await fixture.whenStable();
    expect(el.textContent).toContain('FASE CONCLUÍDA!');
    expect(el.textContent).toContain('+950');

    engine.status.set('GAME_OVER');
    engine.gameOverReason.set('OUT_OF_FUEL');
    await fixture.whenStable();
    expect(el.querySelector('.title-crash')?.textContent?.trim()).toBe('SEM COMBUSTÍVEL!');

    engine.gameOverReason.set('COLLISION');
    await fixture.whenStable();
    expect(el.querySelector('.title-crash')?.textContent?.trim()).toBe('DESTRUÍDO!');

    engine.status.set('VICTORY');
    await fixture.whenStable();
    expect(el.querySelector('.title-gold')?.textContent).toContain('MISSÃO CUMPRIDA!');

    engine.status.set('PLAYING');
    await fixture.whenStable();
    expect(el.querySelector('.overlay')).toBeNull();
  });
});
