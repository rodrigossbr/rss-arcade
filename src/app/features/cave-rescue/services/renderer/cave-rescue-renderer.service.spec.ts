import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CaveRescueEngineService } from '../engine/cave-rescue-engine.service';
import { CaveRescueRendererService } from './cave-rescue-renderer.service';

describe('CaveRescueRendererService', () => {
  it('should draw cavern snapshot without throwing', () => {
    TestBed.configureTestingModule({});
    const engine = TestBed.inject(CaveRescueEngineService);
    const renderer = TestBed.inject(CaveRescueRendererService);

    const mockGrad = { addColorStop: vi.fn() };
    const ctx = {
      canvas: { width: 800, height: 440 },
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      ellipse: vi.fn(),
      roundRect: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillText: vi.fn(),
      createLinearGradient: vi.fn(() => mockGrad),
      createRadialGradient: vi.fn(() => mockGrad),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      font: '',
      textAlign: 'left',
      shadowColor: '',
      shadowBlur: 0,
    } as unknown as CanvasRenderingContext2D;

    const snapshot = engine.getCurrentSnapshot();
    expect(() => renderer.render(ctx, { ...snapshot, isDark: true })).not.toThrow();
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});
