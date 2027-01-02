import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { RiverStrikeStagesData } from '../../data/river-strike-stages.data';
import { RiverStrikeSettingsStore } from '../../stores/river-strike-settings/river-strike-settings.store';
import { RiverStrikeEngineService } from './river-strike-engine.service';

describe('RiverStrikeEngineService', () => {
  let service: RiverStrikeEngineService;
  let store: RiverStrikeSettingsStore;
  let rafCallbacks: FrameRequestCallback[];

  beforeEach(() => {
    localStorage.clear();
    rafCallbacks = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    TestBed.configureTestingModule({});
    store = TestBed.inject(RiverStrikeSettingsStore);
    service = TestBed.inject(RiverStrikeEngineService);
  });

  afterEach(() => {
    service.stopGame();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const flushFrame = (timestamp: number): void => {
    const pending = rafCallbacks.splice(0);
    pending.forEach((cb) => cb(timestamp));
  };

  it('should provide 10 longer stages and clamp out-of-range lookups', () => {
    expect(RiverStrikeStagesData.STAGES).toHaveLength(10);
    expect(RiverStrikeStagesData.getStage(0).stageNumber).toBe(1);
    expect(RiverStrikeStagesData.getStage(1).targetDistance).toBe(360);
    expect(RiverStrikeStagesData.getStage(99).stageNumber).toBe(10);
    expect(RiverStrikeStagesData.getStage(10).targetDistance).toBe(840);
  });

  it('should scale fuel drain, score, and bridge HP with difficulty and throttle', () => {
    service.setDifficulty('easy');
    service.startGame(1);
    flushFrame(16);
    const easyFuelAfter1Frame = service.fuel();
    service.stopGame();

    service.setDifficulty('hard');
    service.startGame(1);
    flushFrame(16);
    const hardFuelAfter1Frame = service.fuel();
    expect(hardFuelAfter1Frame).toBeLessThan(easyFuelAfter1Frame);

    const fuelBeforeBoost = service.fuel();
    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
    flushFrame(32);
    const drainWithBoost = fuelBeforeBoost - service.fuel();
    const drainNormal = 100 - hardFuelAfter1Frame;
    expect(drainWithBoost).toBeGreaterThan(drainNormal);
    service.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowUp' }));

    const player = service.player();
    service.enemies.set([
      {
        id: 5001,
        type: 'ENEMY_SHIP',
        x: player.x,
        y: player.y - 25,
        width: 40,
        height: 30,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    service.bullets.set([
      {
        id: 5002,
        type: 'BULLET',
        x: player.x + 15,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    const scoreBeforeKill = service.score();
    flushFrame(48);
    expect(service.score() - scoreBeforeKill).toBeGreaterThanOrEqual(200);
    expect(service.difficultyConfig().extraBridgeHp).toBe(1);
  });

  it('should start with initial safe river slices and stop cleanly', () => {
    service.startGame();
    expect(service.status()).toBe('PLAYING');
    expect(service.gameOverReason()).toBeNull();
    expect(service.riverSlices().length).toBeGreaterThan(30);
    expect(service.fuel()).toBe(100);

    service.stopGame();
    expect(service.status()).toBe('IDLE');
  });

  it('should move player left/right with keyboard input and fire bullets with Space', () => {
    service.startGame();
    const initialX = service.player().x;

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowRight' }));
    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'Space' }));
    flushFrame(300);

    expect(service.player().x).toBeGreaterThan(initialX);
    expect(service.bullets().length).toBe(1);
    expect(service.fuel()).toBeLessThan(100);

    service.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
    service.handleKeyUp(new KeyboardEvent('keyup', { code: 'Space' }));

    const rightX = service.player().x;
    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'ArrowLeft' }));
    flushFrame(316);
    expect(service.player().x).toBeLessThan(rightX);
    service.handleKeyUp(new KeyboardEvent('keyup', { code: 'ArrowLeft' }));
  });

  it('should keep helicopter strictly inside river banks and away from islands', () => {
    service.startGame();
    service.riverSlices.set([
      {
        id: 1,
        y: 80,
        height: 40,
        leftBank: 20, // 120px
        rightBank: 20, // 480px
        islandStart: 45, // 270px
        islandWidth: 10, // 330px
      },
    ]);
    service.enemies.set([
      {
        id: 700,
        type: 'ENEMY_HELI',
        x: 118,
        y: 85,
        width: 40,
        height: 30,
        speedX: -3,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    const heliLeft = service.enemies()[0];
    expect(heliLeft.x).toBeGreaterThanOrEqual(126);
    expect(heliLeft.speedX).toBeGreaterThan(0);

    service.enemies.set([
      {
        id: 701,
        type: 'ENEMY_HELI',
        x: 230,
        y: 85,
        width: 40,
        height: 30,
        speedX: 3,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    flushFrame(32);
    const heliBeforeIsland = service.enemies()[0];
    expect(heliBeforeIsland.x + heliBeforeIsland.width).toBeLessThanOrEqual(264);
    expect(heliBeforeIsland.speedX).toBeLessThan(0);
  });

  it('should detect collision with central island', () => {
    service.startGame();
    const player = service.player();
    service.riverSlices.set([
      {
        id: 50,
        y: player.y,
        height: 40,
        leftBank: 5,
        rightBank: 5,
        islandStart: 45,
        islandWidth: 10,
      },
    ]);

    flushFrame(16);
    expect(service.status()).toBe('GAME_OVER');
    expect(service.gameOverReason()).toBe('COLLISION');
  });

  it('should destroy enemy with bullet and award points', () => {
    service.startGame();
    const player = service.player();
    service.enemies.set([
      {
        id: 999,
        type: 'ENEMY_SHIP',
        x: player.x,
        y: player.y - 25,
        width: 40,
        height: 30,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    service.bullets.set([
      {
        id: 1000,
        type: 'BULLET',
        x: player.x + 15,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    expect(service.enemies().length).toBe(0);
    expect(service.bullets().length).toBe(0);
    expect(service.score()).toBeGreaterThanOrEqual(150);
  });

  it('should destroy only one enemy with each bullet', () => {
    service.startGame();
    const player = service.player();
    const enemy = {
      type: 'ENEMY_SHIP' as const,
      x: player.x,
      y: player.y - 25,
      width: 40,
      height: 30,
      speedX: 0,
      active: true,
      hp: 1,
      maxHp: 1,
    };
    service.enemies.set([
      { ...enemy, id: 1001 },
      { ...enemy, id: 1002 },
    ]);
    service.bullets.set([
      {
        id: 1003,
        type: 'BULLET',
        x: player.x + 15,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    expect(service.enemies()).toHaveLength(1);
    expect(service.score()).toBe(150);
  });

  it('should damage armored bridge and advance to STAGE_CLEAR unlocking next stage', () => {
    store.updatePartialState({ maxUnlockedStage: 3 });
    service.startGame(3);
    const player = service.player();

    service.enemies.set([
      {
        id: 2001,
        type: 'BRIDGE',
        x: 100,
        y: player.y - 30,
        width: 400,
        height: 36,
        speedX: 0,
        active: true,
        hp: 2,
        maxHp: 2,
      },
    ]);
    service.bullets.set([
      {
        id: 2002,
        type: 'BULLET',
        x: player.x + 16,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    expect(service.status()).toBe('PLAYING');
    expect(service.enemies()[0].hp).toBe(1);

    service.bullets.set([
      {
        id: 2003,
        type: 'BULLET',
        x: player.x + 16,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    flushFrame(32);

    expect(service.status()).toBe('STAGE_CLEAR');
    expect(service.maxUnlockedStage()).toBe(4);
    expect(service.lastStageBonus()).toBeGreaterThan(1500);
  });

  it('should trigger VICTORY when destroying stage 10 bridge', () => {
    store.updatePartialState({ maxUnlockedStage: 10 });
    service.startGame(10);
    const player = service.player();

    service.enemies.set([
      {
        id: 3001,
        type: 'BRIDGE',
        x: 100,
        y: player.y - 30,
        width: 400,
        height: 36,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 6,
      },
    ]);
    service.bullets.set([
      {
        id: 3002,
        type: 'BULLET',
        x: player.x + 16,
        y: player.y - 10,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    expect(service.status()).toBe('VICTORY');
    expect(service.stageProgress()).toBe(100);
  });

  it('should distinguish COLLISION and OUT_OF_FUEL on GAME_OVER and refuel on FUEL pickup', () => {
    service.startGame();
    service.fuel.set(40);
    const player = service.player();
    service.enemies.set([
      {
        id: 888,
        type: 'FUEL',
        x: player.x,
        y: player.y - 5,
        width: 30,
        height: 50,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);

    flushFrame(16);
    expect(service.fuel()).toBeGreaterThan(99);

    service.fuel.set(0);
    flushFrame(32);
    expect(service.status()).toBe('GAME_OVER');
    expect(service.gameOverReason()).toBe('OUT_OF_FUEL');
    expect(service.highScore()).toBe(service.score());
  });

  it('should trigger COLLISION when player hits river bank', () => {
    service.startGame();
    service.player.set({ ...service.player(), x: 0 });
    flushFrame(16);
    expect(service.status()).toBe('GAME_OVER');
    expect(service.gameOverReason()).toBe('COLLISION');
  });

  it('should handle enemy jet movement and despawn outside screen', () => {
    service.startGame();
    service.enemies.set([
      {
        id: 4001,
        type: 'ENEMY_JET',
        x: 598,
        y: 120,
        width: 42,
        height: 24,
        speedX: 65,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    flushFrame(16);
    expect(service.enemies()).toHaveLength(0);
  });

  it('should restrict preview stage selection to unlocked stages and support Enter/M shortcuts', () => {
    service.selectPreviewStage(5);
    expect(service.stageNumber()).toBe(1);

    store.updatePartialState({ maxUnlockedStage: 5 });
    service.selectPreviewStage(4);
    expect(service.stageNumber()).toBe(4);

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyM' }));
    expect(service.isMuted()).toBe(true);

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(service.status()).toBe('PLAYING');
    expect(service.stageNumber()).toBe(4);
  });
});
