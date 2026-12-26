import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersBoard } from './checkers-board';

describe('CheckersBoard', () => {
  let fixture: ComponentFixture<CheckersBoard>;
  let engine: CheckersEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersBoard],
      providers: [provideRouter([])],
    }).compileComponents();

    engine = TestBed.inject(CheckersEngineService);
    fixture = TestBed.createComponent(CheckersBoard);
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
    localStorage.clear();
  });

  it('should create and handle Escape and Z keyboard shortcuts', () => {
    const clearSpy = vi.spyOn(engine, 'clearSelection');
    const undoSpy = vi.spyOn(engine, 'undoMove');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(clearSpy).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Z' }));
    expect(undoSpy).toHaveBeenCalledTimes(2);
  });

  it('should stop game when navigating back or destroying page', () => {
    const stopSpy = vi.spyOn(engine, 'stopGame');
    engine.startGame();

    const backBtn = (fixture.nativeElement as HTMLElement).querySelector(
      'app-arcade-back-button button',
    ) as HTMLButtonElement | null;
    backBtn?.click();

    fixture.destroy();
    expect(stopSpy).toHaveBeenCalled();
  });
});
