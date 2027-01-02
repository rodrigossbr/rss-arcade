import { TestBed } from '@angular/core/testing';
import { CyberMazeStagesData } from '../../data/cyber-maze-stages.data';
import { CyberMazeConstants } from '../../models/cyber-maze-constants.model';
import { CyberMazeEngineService } from './cyber-maze-engine.service';

describe('CyberMazeEngineService', () => {
  let service: CyberMazeEngineService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CyberMazeEngineService);
  });

  afterEach(() => {
    service.stopGame();
    localStorage.clear();
  });

  it('should persist difficulty selection and adjust starting lives', () => {
    service.setDifficulty('easy');
    expect(service.difficulty()).toBe('easy');
    service.startStage(1);
    expect(service.lives()).toBe(4);

    service.setDifficulty('hard');
    service.startStage(1);
    expect(service.lives()).toBe(2);
  });

  it('should move player, collect dots, and handle pause/mute toggles', () => {
    service.startStage(1);
    const initialDots = service.dotsRemaining();
    const initialPos = service.getPlayerPosition();

    // Advance past ready timer (1.25s)
    for (let i = 0; i < 30; i++) {
      service.step(0.05);
    }

    const movedPos = service.getPlayerPosition();
    expect(movedPos.x).toBeLessThan(initialPos.x);
    expect(service.dotsRemaining()).toBeLessThan(initialDots);
    expect(service.score()).toBeGreaterThanOrEqual(CyberMazeConstants.DOT_POINTS);

    service.togglePause();
    expect(service.status()).toBe('paused');
    const pausedX = service.getPlayerPosition().x;
    service.step(0.05);
    expect(service.getPlayerPosition().x).toBe(pausedX);

    service.togglePause();
    expect(service.status()).toBe('playing');

    const mutedBefore = service.isMuted();
    service.toggleMute();
    expect(service.isMuted()).toBe(!mutedBefore);
  });

  it('should support stage clear, unlocking next stage, and victory on stage 10', () => {
    service.startStage(1);
    expect(service.maxUnlockedStage()).toBe(1);

    const internal = service as unknown as {
      eatenTiles: Set<string>;
      checkPickups(): void;
      handleStageClear(): void;
    };
    internal.handleStageClear();
    expect(service.status()).toBe('stage-clear');
    expect(service.maxUnlockedStage()).toBe(2);
    expect(service.lastStageBonus()).toBeGreaterThan(0);

    service.nextStage();
    expect(service.stageNumber()).toBe(2);
    expect(service.status()).toBe('playing');

    service.startStage(CyberMazeStagesData.TOTAL_STAGES);
    internal.handleStageClear();
    expect(service.status()).toBe('victory');
  });

  it('should trigger frightened mode on power pellet and award combo points when eating a ghost', () => {
    service.startStage(1);
    const internal = service as unknown as {
      readyTimer: number;
      triggerPowerMode(): void;
      checkGhostCollisions(): void;
      ghosts: { x: number; y: number; mode: string }[];
      playerX: number;
      playerY: number;
    };
    internal.readyTimer = 0;
    internal.triggerPowerMode();
    expect(service.frightenedRemaining()).toBeGreaterThan(0);

    const blinky = internal.ghosts[0];
    expect(blinky.mode).toBe('frightened');

    internal.playerX = blinky.x;
    internal.playerY = blinky.y;
    internal.checkGhostCollisions();
    expect(blinky.mode).toBe('eaten');
    expect(service.score()).toBe(CyberMazeConstants.GHOST_BASE_POINTS);

    const pinky = internal.ghosts[1];
    pinky.mode = 'frightened';
    internal.playerX = pinky.x;
    internal.playerY = pinky.y;
    internal.checkGhostCollisions();
    expect(service.score()).toBe(
      CyberMazeConstants.GHOST_BASE_POINTS + CyberMazeConstants.GHOST_BASE_POINTS * 2,
    );
  });

  it('should handle keyboard input and virtual D-pad direction buffering', () => {
    service.startStage(1);
    const preventDefault = vi.fn();
    service.handleKeyDown({ key: 'ArrowRight', preventDefault } as unknown as KeyboardEvent);
    expect(preventDefault).toHaveBeenCalled();

    service.setVirtualDirection('up');
    for (let i = 0; i < 28; i++) {
      service.step(0.05);
    }
    expect(service.status()).toBe('playing');
  });

  it('should wrap player across the horizontal warp tunnel on row 9', () => {
    service.startStage(1);
    const internal = service as unknown as {
      readyTimer: number;
      playerX: number;
      playerY: number;
      playerDir: string;
      queuedDir: string;
    };
    internal.readyTimer = 0;
    internal.playerX = -0.35;
    internal.playerY = CyberMazeConstants.TUNNEL_ROW;
    internal.playerDir = 'left';
    internal.queuedDir = 'left';

    service.step(0.05);
    expect(service.getPlayerPosition().x).toBeGreaterThan(CyberMazeConstants.COLS - 2);

    internal.playerX = CyberMazeConstants.COLS - 0.65;
    internal.playerDir = 'right';
    internal.queuedDir = 'right';
    service.step(0.05);
    expect(service.getPlayerPosition().x).toBeLessThan(1);
  });

  it('should award bonus fruit points when touching active fruit', () => {
    service.startStage(1);
    const internal = service as unknown as {
      readyTimer: number;
      fruitActive: boolean;
      fruitTimer: number;
      playerX: number;
      playerY: number;
      checkPickups(): void;
    };
    internal.readyTimer = 0;
    internal.fruitActive = true;
    internal.fruitTimer = 5;
    internal.playerX = CyberMazeConstants.FRUIT_COL;
    internal.playerY = CyberMazeConstants.FRUIT_ROW;

    internal.checkPickups();
    expect(service.score()).toBe(service.currentStage().fruitPoints);
    expect(internal.fruitActive).toBe(false);
  });

  it('should lose lives on lethal ghost collision and reach game-over at zero lives', () => {
    service.setDifficulty('hard');
    service.startStage(1);
    expect(service.lives()).toBe(2);

    const internal = service as unknown as {
      readyTimer: number;
      dyingTimer: number;
      ghosts: { x: number; y: number; mode: string }[];
      playerX: number;
      playerY: number;
    };
    internal.readyTimer = 0;

    // First death
    internal.playerX = internal.ghosts[0].x;
    internal.playerY = internal.ghosts[0].y;
    internal.ghosts[0].mode = 'chase';
    service.step(0.01);
    expect(internal.dyingTimer).toBeGreaterThan(0);

    for (let i = 0; i < 25; i++) {
      service.step(0.05);
    }
    expect(service.lives()).toBe(1);
    expect(service.status()).toBe('playing');

    // Second death -> game over
    internal.readyTimer = 0;
    internal.playerX = internal.ghosts[0].x;
    internal.playerY = internal.ghosts[0].y;
    internal.ghosts[0].mode = 'chase';
    service.step(0.01);
    for (let i = 0; i < 25; i++) {
      service.step(0.05);
    }
    expect(service.lives()).toBe(0);
    expect(service.status()).toBe('game-over');
  });

  it('should regenerate eaten ghosts inside the house in non-frightened mode during the same power pellet', () => {
    service.startStage(1);
    const internal = service as unknown as {
      readyTimer: number;
      frightenedTimer: number;
      ghosts: { id: string; x: number; y: number; mode: string; releaseTimer: number }[];
      ghostEntering: Set<string>;
      updateGhosts(dt: number): void;
      updateGhostInHouse(
        ghost: { id: string; x: number; y: number; mode: string; releaseTimer: number },
        baseSpeed: number,
        dt: number,
      ): void;
    };
    internal.readyTimer = 0;
    internal.frightenedTimer = 6;

    const blinky = internal.ghosts[0];
    blinky.mode = 'eaten';
    blinky.x = CyberMazeConstants.GATE_COL;
    blinky.y = CyberMazeConstants.HOUSE_EXIT_ROW;

    // Enter gate and regenerate inside house
    internal.updateGhosts(0.016);
    expect(internal.ghostEntering.has(blinky.id)).toBe(true);
    for (let i = 0; i < 30; i++) {
      internal.updateGhosts(0.02);
    }
    expect(blinky.mode).toBe('house');

    // Release and exit house -> must NOT be frightened again during the same pellet
    blinky.releaseTimer = 0;
    for (let i = 0; i < 40; i++) {
      internal.updateGhostInHouse(blinky, 6, 0.02);
    }
    expect(blinky.mode === 'scatter' || blinky.mode === 'chase').toBe(true);
  });
});
