import { ComponentFixture, TestBed } from '@angular/core/testing';
import { I18nService } from '@core/i18n/i18n.service';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RiverRaidOverlay } from './river-raid-overlay';

describe('RiverRaidOverlay', () => {
  let component: RiverRaidOverlay;
  let fixture: ComponentFixture<RiverRaidOverlay>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RiverRaidOverlay],
    }).compileComponents();

    TestBed.inject(I18nService).setLang('pt');
    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
    localStorage.clear();
  });

  it('should render IDLE, PLAYING, GAME_OVER states and toggle sound', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.title-neon')?.textContent?.trim()).toBe('RIVER RAID');
    expect(el.querySelector('.btn-start')?.textContent?.trim()).toBe('INICIAR MISSÃO');

    const soundBtn = el.querySelector('.btn-sound') as HTMLButtonElement;
    soundBtn.click();
    await fixture.whenStable();
    expect(engine.isMuted()).toBe(true);
    expect(soundBtn.textContent?.trim()).toBe('Som: OFF');

    engine.status.set('GAME_OVER');
    engine.score.set(450);
    await fixture.whenStable();
    expect(el.querySelector('.title-crash')?.textContent?.trim()).toBe('DESTRUÍDO!');
    expect(el.querySelector('.btn-start')?.textContent?.trim()).toBe('TENTAR DE NOVO');

    engine.status.set('PLAYING');
    await fixture.whenStable();
    expect(el.querySelector('.overlay')).toBeNull();
  });
});
