import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { TurboHorizonEngineService } from '../engine/turbo-horizon-engine.service';
import { TurboHorizonRendererService } from './turbo-horizon-renderer.service';

describe('TurboHorizonRendererService', () => {
  it('should render day, night, snow, and fog weather modes without throwing', () => {
    TestBed.configureTestingModule({});
    const engine = TestBed.inject(TurboHorizonEngineService);
    const renderer = TestBed.inject(TurboHorizonRendererService);

    const mockGrad = { addColorStop: vi.fn() };
    const ctx = {
      canvas: { width: 800, height: 440 },
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      closePath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      createLinearGradient: vi.fn(() => mockGrad),
      fillStyle: '',
      globalAlpha: 1,
    } as unknown as CanvasRenderingContext2D;

    const base = engine.getCurrentSnapshot();
    for (const weather of ['day', 'night', 'snow', 'fog'] as const) {
      expect(() =>
        renderer.render(ctx, { ...base, weather, boosting: true, braking: true }),
      ).not.toThrow();
    }
    expect(ctx.fillRect).toHaveBeenCalled();
  });
});
