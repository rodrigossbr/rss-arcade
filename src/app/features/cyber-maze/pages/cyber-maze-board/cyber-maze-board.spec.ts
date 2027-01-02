import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CyberMazeEngineService } from '../../services/engine/cyber-maze-engine.service';
import { CyberMazeBoard } from './cyber-maze-board';

describe('CyberMazeBoard', () => {
  let component: CyberMazeBoard;
  let fixture: ComponentFixture<CyberMazeBoard>;
  let engine: CyberMazeEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CyberMazeBoard],
      providers: [provideRouter([]), provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(CyberMazeEngineService);
    fixture = TestBed.createComponent(CyberMazeBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
    localStorage.clear();
  });

  it('should render start dialog, stage picker, and difficulty selector', () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('CYBER MAZE');
    expect(el.querySelectorAll('.stage-chip')).toHaveLength(10);
    expect(el.querySelectorAll('.diff-chip')).toHaveLength(3);
  });

  it('should start game when clicking the start button and accept D-pad events', () => {
    const startBtn = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.btn-neon',
    );
    expect(startBtn).toBeTruthy();
    startBtn?.click();
    fixture.detectChanges();
    expect(engine.status()).toBe('playing');

    (
      component as unknown as { onGamepadControl(e: { action: string; pressed: boolean }): void }
    ).onGamepadControl({ action: 'right', pressed: true });
    expect(engine.status()).toBe('playing');
  });
});
