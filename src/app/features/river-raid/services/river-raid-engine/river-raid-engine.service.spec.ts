import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { RiverRaidEngineService } from './river-raid-engine.service';

describe('RiverRaidEngineService', () => {
  let service: RiverRaidEngineService;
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
    service = TestBed.inject(RiverRaidEngineService);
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

  it('should start with initial safe river slices and stop cleanly', () => {
    service.startGame();
    expect(service.status()).toBe('PLAYING');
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
      },
    ]);

    flushFrame(16);

    expect(service.enemies()).toHaveLength(1);
    expect(service.score()).toBe(150);
  });

  it('should bounce helicopter enemy horizontally and crash player on enemy collision', () => {
    service.startGame();
    const player = service.player();
    service.enemies.set([
      {
        id: 700,
        type: 'ENEMY_HELI',
        x: 49,
        y: 100,
        width: 40,
        height: 30,
        speedX: -2,
        active: true,
      },
    ]);
    flushFrame(16);
    expect(service.enemies()[0].speedX).toBe(2);

    service.enemies.set([
      {
        id: 701,
        type: 'ENEMY_SHIP',
        x: player.x,
        y: player.y,
        width: 40,
        height: 30,
        speedX: 0,
        active: true,
      },
    ]);
    flushFrame(32);
    expect(service.status()).toBe('GAME_OVER');
  });

  it('should trigger GAME_OVER when player collides with river bank', () => {
    service.startGame();
    service.player.set({ ...service.player(), x: 0 });
    flushFrame(16);
    expect(service.status()).toBe('GAME_OVER');
  });

  it('should refuel when colliding with FUEL and trigger GAME_OVER when fuel runs out', () => {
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
      },
    ]);

    flushFrame(16);
    expect(service.fuel()).toBeGreaterThan(99);

    service.fuel.set(0);
    flushFrame(32);
    expect(service.status()).toBe('GAME_OVER');
    expect(service.highScore()).toBe(service.score());
  });

  it('should start mission when handleKeyDown receives Enter while IDLE and toggle mute with M', () => {
    expect(service.status()).toBe('IDLE');
    expect(service.isMuted()).toBe(false);

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyM' }));
    expect(service.isMuted()).toBe(true);

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(service.status()).toBe('PLAYING');
  });
});
