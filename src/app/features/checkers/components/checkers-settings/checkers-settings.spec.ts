import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARCADE_I18N_CONFIG } from '@core/i18n/arcade-i18n.config';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersSettings } from './checkers-settings';

describe('CheckersSettings', () => {
  let fixture: ComponentFixture<CheckersSettings>;
  let engine: CheckersEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersSettings],
      providers: [provideRssI18nTranslate(ARCADE_I18N_CONFIG)],
    }).compileComponents();

    await TestBed.inject(RssI18nTranslateService).setLang('pt');
    engine = TestBed.inject(CheckersEngineService);
    fixture = TestBed.createComponent(CheckersSettings);
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.ngOnDestroy();
    localStorage.clear();
  });

  it('should toggle mode, difficulty, and mute settings via buttons', async () => {
    const el = fixture.nativeElement as HTMLElement;
    const buttons = () => Array.from(el.querySelectorAll('button'));

    // Modo inicial é 'ai' e mostra 3 botões de dificuldade
    expect(buttons().length).toBe(6);

    // Seleciona dificuldade 'hard'
    const hardBtn = buttons().find((b) => b.textContent?.trim() === 'Difícil');
    hardBtn?.click();
    await fixture.whenStable();
    expect(engine.difficulty()).toBe('hard');

    // Alterna som
    const muteBtn = buttons().find((b) => b.textContent?.includes('Som:'));
    muteBtn?.click();
    await fixture.whenStable();
    expect(engine.isMuted()).toBe(true);

    // Muda para 2 Jogadores (oculta botões de dificuldade)
    const pvpBtn = buttons().find((b) => b.textContent?.trim() === '2 Jogadores');
    pvpBtn?.click();
    await fixture.whenStable();
    expect(engine.mode()).toBe('pvp');
    expect(buttons().length).toBe(3);

    // Volta para VS IA
    const aiBtn = buttons().find((b) => b.textContent?.trim() === 'VS IA');
    aiBtn?.click();
    await fixture.whenStable();
    expect(engine.mode()).toBe('ai');
  });
});
