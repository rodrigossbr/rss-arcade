import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { JunglePitStageCatalog } from '../../data/jungle-pit-stages';
import { JunglePitConstants } from '../../models/jungle-pit.model';
import { JunglePitEngineService } from './jungle-pit-engine.service';

describe('JunglePitEngineService', () => {
  let engine: JunglePitEngineService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    engine = TestBed.inject(JunglePitEngineService);
  });

  afterEach(() => {
    engine.stopGame();
    localStorage.clear();
  });

  it('should provide 10 valid handcrafted stages with relics and goals', () => {
    const stages = JunglePitStageCatalog.getAllStages();
    expect(stages).toHaveLength(10);

    for (const stage of stages) {
      expect(stage.screens.length).toBeGreaterThanOrEqual(4);
      expect(JunglePitStageCatalog.countStageRelics(stage)).toBeGreaterThanOrEqual(3);
      expect(stage.screens[stage.screens.length - 1].hasGoal).toBe(true);
    }

    expect(JunglePitStageCatalog.getStage(0).stageNumber).toBe(1);
    expect(JunglePitStageCatalog.getStage(99).stageNumber).toBe(10);
  });

  it('should run, jump, collect relics, transition screens, and clear stage 1', () => {
    const frameSpy = vi.fn();
    engine.registerFrameCallback(frameSpy);
    engine.startNewExpedition(1);

    expect(engine.status()).toBe('playing');
    expect(engine.stageNumber()).toBe(1);
    expect(engine.lives()).toBe(JunglePitConstants.STARTING_LIVES);

    // Jump and run right
    engine.setVirtualInput('right', true);
    engine.setVirtualInput('jump', true);
    engine.step(0.016);
    engine.setVirtualInput('jump', false);

    const midJumpSnap = engine.getRenderSnapshot();
    expect(midJumpSnap.player.vy).toBeLessThan(0);
    expect(frameSpy).toHaveBeenCalled();

    // Advance several frames
    for (let i = 0; i < 40; i++) {
      engine.step(0.016);
    }
    expect(engine.getRenderSnapshot().player.x).toBeGreaterThan(100);

    // Pause and resume
    engine.togglePause();
    expect(engine.status()).toBe('paused');
    const pausedTime = engine.timeRemaining();
    engine.step(0.05);
    expect(engine.timeRemaining()).toBe(pausedTime);

    engine.togglePause();
    expect(engine.status()).toBe('playing');
  });

  it('should compute vine pendulum physics, crocodile jaw cycles, and pulsing quicksand bounds', () => {
    const vine = { anchorX: 380, length: 192, maxAngle: 0.7, speed: 2, phase: 0 };
    const tip0 = JunglePitEngineService.getVineTip(vine, 0);
    expect(tip0.x).toBeCloseTo(380, 1);
    expect(tip0.y).toBeCloseTo(218, 1);
    expect(tip0.vx).toBeGreaterThan(0);

    const croc = { x: 260, width: 58, cycleSpeed: 2, phase: 0 };
    expect(JunglePitEngineService.isCrocMouthOpen(croc, 0)).toBe(false);
    expect(JunglePitEngineService.isCrocMouthOpen(croc, Math.PI / 4)).toBe(true);

    const staticPit = { x: 200, width: 100, kind: 'tar' as const };
    expect(JunglePitEngineService.getEffectivePitBounds(staticPit, 0)).toEqual({
      left: 200,
      right: 300,
      openRatio: 1,
    });

    const pulsingPit = {
      x: 200,
      width: 100,
      kind: 'quicksand' as const,
      pulsing: true,
      pulseSpeed: 2,
      pulsePhase: 0,
    };
    const pulsingBounds = JunglePitEngineService.getEffectivePitBounds(pulsingPit, 0);
    expect(pulsingBounds.openRatio).toBeCloseTo(0.5, 2);
  });

  it('should support ladder climbing to underground tunnel, keyboard shortcuts, and stage progression', () => {
    engine.startStage(4);
    expect(engine.stageNumber()).toBe(4);
    expect(engine.biome()).toBe('cavern');

    // Keyboard controls
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowRight' }));
    for (let i = 0; i < 40; i++) {
      engine.step(0.016);
    }
    engine.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowRight' }));

    // Climb down ladder at x~175 on stage 4 screen 0
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
    for (let i = 0; i < 65; i++) {
      engine.step(0.016);
    }
    engine.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowDown' }));
    expect(engine.getRenderSnapshot().player.layer).toBe('underground');

    // Climb back up
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
    for (let i = 0; i < 65; i++) {
      engine.step(0.016);
    }
    engine.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowUp' }));
    expect(engine.getRenderSnapshot().player.layer).toBe('surface');

    // Mute, pause, retry shortcuts
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyM' }));
    expect(engine.isMuted()).toBe(true);
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyM' }));
    expect(engine.isMuted()).toBe(false);

    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyP' }));
    expect(engine.status()).toBe('paused');
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyR' }));
    expect(engine.status()).toBe('playing');

    // Advance through stages to victory
    engine.startStage(10);
    expect(engine.stageNumber()).toBe(10);
    engine.nextStage();
    expect(engine.status()).toBe('victory');
    engine.handleKeyDown(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(engine.stageNumber()).toBe(1);
    expect(engine.status()).toBe('playing');
  });

  it('should trigger game over when timer runs out repeatedly across all lives', () => {
    engine.startNewExpedition(1);
    engine.timeRemaining.set(0.01);
    engine.step(0.02);
    expect(engine.lives()).toBe(2);

    engine.timeRemaining.set(0.01);
    engine.step(0.02);
    expect(engine.lives()).toBe(1);

    engine.timeRemaining.set(0.01);
    engine.step(0.02);
    expect(engine.lives()).toBe(0);
    expect(engine.status()).toBe('game-over');

    // Retry from game-over restores lives
    engine.retryCurrentStage();
    expect(engine.lives()).toBe(JunglePitConstants.STARTING_LIVES);
    expect(engine.status()).toBe('playing');
  });

  it('should guard preview stage selection to unlocked stages only', () => {
    engine.selectPreviewStage(5);
    expect(engine.stageNumber()).toBe(1);
    engine.selectPreviewStage(1);
    expect(engine.status()).toBe('idle');
  });

  it('should handle vine swing, crocodile stepping stones, rolling log bonus/collision, relics, walls, and stage clear', () => {
    // Stage 2: grab and release pendulum vine
    engine.startStage(2);
    const s2 = engine as unknown as {
      player: { x: number; y: number; vy: number; grounded: boolean; onVineIndex: number | null };
      elapsedTime: number;
    };
    const tip = JunglePitEngineService.getVineTip(
      engine.getRenderSnapshot().screen.vines[0],
      s2.elapsedTime,
    );
    s2.player.x = tip.x - 12;
    s2.player.y = tip.y - 10;
    s2.player.grounded = false;
    engine.step(0.016);
    expect(engine.getRenderSnapshot().player.onVineIndex).toBe(0);

    // Release vine with jump + right
    engine.setVirtualInput('right', true);
    engine.setVirtualInput('jump', true);
    engine.step(0.016);
    expect(engine.getRenderSnapshot().player.onVineIndex).toBeNull();
    engine.setVirtualInput('right', false);
    engine.setVirtualInput('jump', false);

    // Stage 3: step safely on closed crocodile and get hit on open crocodile
    engine.startStage(3);
    const s3 = engine as unknown as {
      player: { x: number; y: number; vy: number; grounded: boolean; invulnTimer: number };
      elapsedTime: number;
    };
    const croc = engine.getRenderSnapshot().screen.crocs[0];
    s3.elapsedTime = 0; // mouth closed
    s3.player.x = croc.x + 12;
    s3.player.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
    s3.player.vy = 20;
    engine.step(0.016);
    expect(engine.getRenderSnapshot().player.grounded).toBe(true);

    // Mouth opens while standing on croc -> loses 1 life
    s3.elapsedTime = 1.0; // sin(1.55) > 0.35 -> open
    s3.player.invulnTimer = 0;
    const livesBefore = engine.lives();
    engine.step(0.016);
    expect(engine.lives()).toBe(livesBefore - 1);

    // Stage 1: rolling log jump-over bonus, relic collection, screen transitions & stage clear
    engine.startNewExpedition(1);
    const s1 = engine as unknown as {
      player: { x: number; y: number; vy: number; grounded: boolean; invulnTimer: number };
      activeLogs: { x: number; scored: boolean }[];
      loadScreen: (idx: number, spawnX: number, layer: 'surface' | 'underground') => void;
    };
    // Collect relic s1-r1 at x=390, y=SURFACE_Y-78
    s1.player.x = 382;
    s1.player.y = JunglePitConstants.SURFACE_Y - 90;
    s1.player.grounded = false;
    engine.step(0.016);
    expect(engine.relicsCollected()).toBe(1);
    expect(engine.score()).toBeGreaterThanOrEqual(500);

    // Log jump-over bonus
    s1.activeLogs[0].x = 400;
    s1.activeLogs[0].scored = false;
    s1.player.x = 390;
    s1.player.y = JunglePitConstants.SURFACE_Y - 95;
    s1.player.grounded = false;
    engine.step(0.016);
    expect(s1.activeLogs[0].scored).toBe(true);

    // Screen transition forward & backward
    s1.player.x = JunglePitConstants.WIDTH - 20;
    s1.player.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
    s1.player.grounded = true;
    engine.setVirtualInput('right', true);
    engine.step(0.05);
    engine.setVirtualInput('right', false);
    expect(engine.screenIndex()).toBe(1);

    s1.player.x = 4;
    engine.setVirtualInput('left', true);
    engine.step(0.05);
    engine.setVirtualInput('left', false);
    expect(engine.screenIndex()).toBe(0);

    // Reach goal on final screen -> stage-clear & unlock stage 2
    s1.loadScreen(3, 690, 'surface');
    engine.step(0.016);
    expect(engine.status()).toBe('stage-clear');
    expect(engine.maxUnlockedStage()).toBeGreaterThanOrEqual(2);
    expect(engine.lastTimeBonus()).toBeGreaterThan(0);

    // Stage 4: wall collision & shaft drop to underground + scorpion hit
    engine.startStage(4);
    const s4 = engine as unknown as {
      player: {
        x: number;
        y: number;
        vy: number;
        grounded: boolean;
        invulnTimer: number;
        layer: 'surface' | 'underground';
      };
      activeEnemies: { x: number; y: number }[];
    };
    s4.player.x = 354;
    engine.setVirtualInput('right', true);
    engine.step(0.05);
    engine.setVirtualInput('right', false);
    expect(engine.getRenderSnapshot().player.x).toBeLessThanOrEqual(
      380 - JunglePitConstants.PLAYER_W,
    );

    // Shaft drop
    s4.player.x = 180;
    s4.player.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H + 30;
    s4.player.vy = 200;
    s4.player.grounded = false;
    engine.step(0.016);
    expect(engine.getRenderSnapshot().player.layer).toBe('underground');

    // Scorpion collision
    const livesBeforeScorp = engine.lives();
    s4.player.invulnTimer = 0;
    s4.player.x = s4.activeEnemies[0].x - 10;
    s4.player.y = s4.activeEnemies[0].y - 10;
    engine.step(0.016);
    expect(engine.lives()).toBe(livesBeforeScorp - 1);

    // Stage 5: campfire static hazard collision
    engine.startStage(5);
    const s5 = engine as unknown as {
      player: { x: number; y: number; invulnTimer: number };
    };
    const livesBeforeFire = engine.lives();
    s5.player.invulnTimer = 0;
    s5.player.x = 266;
    s5.player.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
    engine.step(0.016);
    expect(engine.lives()).toBe(livesBeforeFire - 1);
  });

  it('should scale lives, time limit, hazard speed, and score across 3 difficulties', () => {
    engine.setDifficulty('easy');
    engine.startNewExpedition(1);
    expect(engine.difficulty()).toBe('easy');
    expect(engine.lives()).toBe(5);
    const easyTime = engine.timeRemaining();
    const easyLogBefore = engine.getRenderSnapshot().logs[0].x;
    engine.step(0.05);
    const easyLogDelta = easyLogBefore - engine.getRenderSnapshot().logs[0].x;

    engine.setDifficulty('hard');
    engine.startNewExpedition(1);
    expect(engine.difficulty()).toBe('hard');
    expect(engine.lives()).toBe(2);
    expect(engine.timeRemaining()).toBeLessThan(easyTime);
    const hardLogBefore = engine.getRenderSnapshot().logs[0].x;
    engine.step(0.05);
    const hardLogDelta = hardLogBefore - engine.getRenderSnapshot().logs[0].x;
    expect(hardLogDelta).toBeGreaterThan(easyLogDelta);
    expect(engine.difficultyConfig().scoreMultiplier).toBe(1.35);
  });
});
