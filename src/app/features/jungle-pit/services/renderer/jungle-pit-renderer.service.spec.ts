import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { JunglePitStageCatalog } from '../../data/jungle-pit-stages';
import {
  JunglePitBiome,
  JunglePitConstants,
  JunglePitRenderSnapshot,
} from '../../models/jungle-pit.model';
import { JunglePitRendererService } from './jungle-pit-renderer.service';

describe('JunglePitRendererService', () => {
  let renderer: JunglePitRendererService;

  const createMockCtx = (): CanvasRenderingContext2D => {
    const gradientMock = { addColorStop: vi.fn() };
    return {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      globalAlpha: 1,
      font: '',
      textAlign: 'left',
      createLinearGradient: vi.fn(() => gradientMock),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    renderer = TestBed.inject(JunglePitRendererService);
  });

  it('should render all 7 biomes, entities, relics, enemies, goals, and effects without error', () => {
    const ctx = createMockCtx();
    const biomes: readonly JunglePitBiome[] = [
      'day',
      'swamp',
      'cavern',
      'dusk',
      'night',
      'volcano',
      'temple',
    ];

    for (const biome of biomes) {
      const stage = JunglePitStageCatalog.getStage(biome === 'temple' ? 10 : 3);
      const snap: JunglePitRenderSnapshot = {
        status: 'playing',
        stageNumber: biome === 'temple' ? 10 : 3,
        screenIndex: 3,
        biome,
        elapsedTime: 1.5,
        screen: {
          pits: [
            { x: 100, width: 60, kind: 'tar' },
            { x: 200, width: 60, kind: 'water' },
            { x: 300, width: 60, kind: 'quicksand', pulsing: true },
            { x: 400, width: 56, kind: 'shaft' },
          ],
          vines: [{ anchorX: 250, length: 190, maxAngle: 0.7, speed: 2, phase: 0 }],
          crocs: [
            { x: 210, width: 58, cycleSpeed: 2, phase: 0 },
            { x: 280, width: 58, cycleSpeed: 2, phase: 1.5 },
          ],
          logs: [],
          hazards: [
            { x: 500, kind: 'fire', width: 28, height: 30 },
            { x: 560, kind: 'snake', width: 34, height: 24 },
          ],
          enemies: [],
          ladders: [{ x: 410, width: 36 }],
          walls: [
            { x: 470, width: 30, layer: 'surface' },
            { x: 350, width: 30, layer: 'underground' },
          ],
          relics: [
            { id: 'r1', x: 120, y: 200, layer: 'surface', kind: 'gold', points: 500 },
            { id: 'r2', x: 160, y: 200, layer: 'surface', kind: 'ring', points: 500 },
            { id: 'r3', x: 200, y: 200, layer: 'surface', kind: 'chalice', points: 500 },
            { id: 'r4', x: 240, y: 200, layer: 'surface', kind: 'crown', points: 750 },
            { id: 'r5', x: 280, y: 200, layer: 'surface', kind: 'gold', points: 500 },
          ],
          hasGoal: true,
          goalX: 700,
        },
        player: {
          x: 64,
          y: JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H,
          vx: 120,
          vy: 0,
          facing: 1,
          layer: 'surface',
          grounded: true,
          climbing: biome === 'cavern',
          onVineIndex: biome === 'dusk' ? 0 : null,
          vineCooldown: 0,
          coyoteTimer: 0,
          jumpBufferTimer: 0,
          invulnTimer: biome === 'night' ? 0.5 : 0,
          runCycle: 2,
        },
        logs: [{ id: 'l1', x: 450, speed: 150, radius: 13, rotation: 1, scored: false }],
        enemies: [
          {
            id: 'e1',
            kind: 'scorpion',
            x: 300,
            y: 390,
            dir: 1,
            minX: 200,
            maxX: 500,
            speed: 100,
            baseY: 390,
          },
          {
            id: 'e2',
            kind: 'bat',
            x: 420,
            y: 350,
            dir: -1,
            minX: 200,
            maxX: 500,
            speed: 130,
            baseY: 350,
          },
        ],
        collectedRelics: new Set(['r5']),
        popups: [{ x: 200, y: 180, text: '+500', color: '#facc15', life: 0.7 }],
        screenFlash: biome === 'volcano' ? 0.6 : 0,
      };

      expect(() => renderer.render(ctx, snap)).not.toThrow();
      expect(stage.stageNumber).toBeGreaterThan(0);
    }

    expect(ctx.fillRect).toHaveBeenCalled();
  });
});
