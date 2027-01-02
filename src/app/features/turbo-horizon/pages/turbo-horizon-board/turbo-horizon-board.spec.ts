import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { vi } from 'vitest';
import { TurboHorizonEngineService } from '../../services/engine/turbo-horizon-engine.service';
import { TurboHorizonBoard } from './turbo-horizon-board';

describe('TurboHorizonBoard', () => {
  let component: TurboHorizonBoard;
  let fixture: ComponentFixture<TurboHorizonBoard>;
  let engine: TurboHorizonEngineService;

  beforeEach(async () => {
    localStorage.clear();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [TurboHorizonBoard],
      providers: [provideRouter([]), provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(TurboHorizonEngineService);
    fixture = TestBed.createComponent(TurboHorizonBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should render title, 10 stage chips, 3 difficulties, and start/stop cleanly', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.textContent).toContain('TURBO HORIZON');
    expect(el.querySelectorAll('.stage-chip')).toHaveLength(10);

    const diffButtons = Array.from(el.querySelectorAll('.diff-chip')) as HTMLButtonElement[];
    expect(diffButtons).toHaveLength(3);
    diffButtons[2].click();
    await fixture.whenStable();
    expect(engine.difficulty()).toBe('hard');

    engine.startStage(1);
    await fixture.whenStable();
    expect(engine.status()).toBe('playing');

    fixture.destroy();
    expect(engine.status()).toBe('idle');
  });
});
