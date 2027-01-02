import { TestBed } from '@angular/core/testing';
import { CyberMazeStagesData } from '../../data/cyber-maze-stages.data';
import { CyberMazeConstants } from '../../models/cyber-maze-constants.model';
import { CyberMazeRenderSnapshot } from '../../models/render-snapshot.model';
import { CyberMazeRendererService } from './cyber-maze-renderer.service';

describe('CyberMazeRendererService', () => {
  it('should render maze walls, pellets, fruit, player, ghosts, popups, and ready banner', () => {
    const renderer = TestBed.inject(CyberMazeRendererService);
    const ctx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      shadowColor: '',
      shadowBlur: 0,
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      globalAlpha: 1,
      save: vi.fn(),
      restore: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillText: vi.fn(),
    } as unknown as CanvasRenderingContext2D;

    const snapshot: CyberMazeRenderSnapshot = {
      stage: CyberMazeStagesData.getStage(1),
      status: 'playing',
      eatenTiles: new Set(['1,1']),
      player: { x: 9, y: 15, dir: 'right', mouthPhase: 0.4, dyingProgress: 0 },
      ghosts: [
        {
          id: 'blinky',
          personality: 'blinky',
          color: '#ff4d6d',
          x: 9,
          y: 7,
          dir: 'left',
          mode: 'chase',
          releaseTimer: 0,
          scatterTarget: { col: 17, row: 1 },
          homeTile: { col: 9, row: 9 },
        },
        {
          id: 'pinky',
          personality: 'pinky',
          color: '#f472b6',
          x: 8,
          y: 9,
          dir: 'up',
          mode: 'frightened',
          releaseTimer: 0,
          scatterTarget: { col: 1, row: 1 },
          homeTile: { col: 9, row: 9 },
        },
        {
          id: 'inky',
          personality: 'inky',
          color: '#22d3ee',
          x: 10,
          y: 9,
          dir: 'down',
          mode: 'eaten',
          releaseTimer: 0,
          scatterTarget: { col: 17, row: 19 },
          homeTile: { col: 10, row: 9 },
        },
      ],
      fruit: {
        active: true,
        col: CyberMazeConstants.FRUIT_COL,
        row: CyberMazeConstants.FRUIT_ROW,
        points: 100,
        color: '#fb7185',
        pulse: 0.5,
      },
      frightenedRemaining: 1.5,
      readyTimer: 0.8,
      popups: [{ text: '+200', x: 9, y: 7, color: '#67e8f9', life: 0.5, maxLife: 0.9 }],
      elapsed: 1.2,
    };

    renderer.render(ctx, snapshot);
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalledWith(
      'READY!',
      (CyberMazeConstants.FRUIT_COL + 0.5) * CyberMazeConstants.TILE,
      (CyberMazeConstants.FRUIT_ROW + 0.5) * CyberMazeConstants.TILE,
    );

    // Dying player animation branch
    renderer.render(ctx, {
      ...snapshot,
      readyTimer: 0,
      player: { ...snapshot.player, dyingProgress: 0.5 },
    });
    expect(ctx.arc).toHaveBeenCalled();
  });
});
