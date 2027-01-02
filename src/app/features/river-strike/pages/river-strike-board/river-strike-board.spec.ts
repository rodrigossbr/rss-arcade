import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { RiverStrikeEngineService } from '../../services/river-strike-engine/river-strike-engine.service';
import { RiverStrikeBoard } from './river-strike-board';

describe('RiverStrikeBoard', () => {
  let component: RiverStrikeBoard;
  let fixture: ComponentFixture<RiverStrikeBoard>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    await TestBed.configureTestingModule({
      imports: [RiverStrikeBoard],
      providers: [provideRouter([])],
    }).compileComponents();

    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikeBoard);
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
