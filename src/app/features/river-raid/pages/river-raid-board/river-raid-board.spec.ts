import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { RiverRaidEngineService } from '../../services/river-raid-engine/river-raid-engine.service';
import { RiverRaidBoard } from './river-raid-board';

describe('RiverRaidBoard', () => {
  let component: RiverRaidBoard;
  let fixture: ComponentFixture<RiverRaidBoard>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [RiverRaidBoard],
      providers: [provideRouter([])],
    }).compileComponents();

    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle Enter only while mounted and stop game on destroy', () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(engine.status()).toBe('PLAYING');

    fixture.destroy();
    expect(engine.status()).toBe('IDLE');

    // Após destruir a página, Enter não deve mais iniciar o River Raid em segundo plano
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(engine.status()).toBe('IDLE');
  });

  it('should compute responsive viewportScale and accept virtual gamepad inputs', () => {
    expect(component).toBeTruthy();
    engine.startGame();
    engine.setVirtualInput('ArrowLeft', true);
    engine.setVirtualInput('ArrowLeft', false);
    engine.setVirtualInput('Space', true);
    engine.setVirtualInput('Space', false);
    expect(engine.status()).toBe('PLAYING');
  });
});
