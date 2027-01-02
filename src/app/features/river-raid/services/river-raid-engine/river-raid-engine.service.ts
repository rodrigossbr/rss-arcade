import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import {
  BoundingBox,
  EntityType,
  GameEntity,
  Player,
  RiverSlice,
} from '../../models/river-raid.model';
import { RiverRaidSettingsStore } from '../../stores/river-raid-settings/river-raid-settings.store';
import { RiverRaidAudioService } from '../audio/river-raid-audio.service';

const TARGET_FRAME_MS = 1000 / 60;
const MAX_DELTA_MULTIPLIER = 2.5;
const SHOT_COOLDOWN_MS = 250;

@Injectable({
  providedIn: 'root',
})
export class RiverRaidEngineService implements OnDestroy {
  private readonly settingsStore = inject(RiverRaidSettingsStore);
  private readonly audio = inject(RiverRaidAudioService);

  public readonly GAME_WIDTH = 600;
  public readonly GAME_HEIGHT = 800;
  public readonly SCROLL_SPEED = 5;
  public readonly SLICE_HEIGHT = 20;
  public readonly BULLET_SPEED = 12;

  public readonly status = signal<'IDLE' | 'PLAYING' | 'GAME_OVER'>('IDLE');
  public readonly score = signal(0);
  public readonly highScore = computed(() => this.settingsStore.state().highScore);
  public readonly isMuted = this.audio.isMuted;
  public readonly fuel = signal(100);

  public readonly player = signal<Player>({
    x: 300 - 20,
    y: 650,
    width: 40,
    height: 30,
    speedX: 0,
    maxSpeed: 4,
  });

  public readonly riverSlices = signal<RiverSlice[]>([]);
  public readonly enemies = signal<GameEntity[]>([]);
  public readonly bullets = signal<GameEntity[]>([]);

  private gameLoopId: number | null = null;
  private lastFrameTime: number | null = null;
  private readonly keysPressed = new Set<string>();

  private nextSliceId = 0;
  private nextEntityId = 0;
  private lastShotTime = 0;

  private riverCenter = 50;
  private riverWidth = 60;
  private riverTrend = 0;

  public ngOnDestroy(): void {
    this.stopGame();
  }

  public startGame(): void {
    if (this.status() === 'PLAYING') {
      return;
    }

    this.cancelLoop();
    this.score.set(0);
    this.fuel.set(100);
    this.riverSlices.set([]);
    this.enemies.set([]);
    this.bullets.set([]);
    this.keysPressed.clear();
    this.lastFrameTime = null;
    this.lastShotTime = 0;
    this.audio.resetThrottle();

    this.player.set({
      ...this.player(),
      x: this.GAME_WIDTH / 2 - 20,
      speedX: 0,
    });

    this.nextSliceId = 0;
    this.nextEntityId = 0;
    this.riverCenter = 50;
    this.riverWidth = 70;
    this.riverTrend = 0;

    this.generateInitialMap();
    this.status.set('PLAYING');

    this.gameLoopId = requestAnimationFrame(this.gameLoop);
  }

  public stopGame(): void {
    this.cancelLoop();
    this.keysPressed.clear();
    this.status.set('IDLE');
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  private cancelLoop(): void {
    if (this.gameLoopId !== null) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
    this.lastFrameTime = null;
  }

  private setGameOver(): void {
    this.cancelLoop();
    this.keysPressed.clear();
    this.status.set('GAME_OVER');

    const currentScore = this.score();
    if (currentScore > this.settingsStore.getState().highScore) {
      this.settingsStore.updatePartialState({ highScore: currentScore });
    }
  }

  private readonly gameLoop = (timestamp: number): void => {
    if (this.status() !== 'PLAYING') {
      return;
    }

    const dt = this.computeDeltaMultiplier(timestamp);
    this.stepFrame(dt, timestamp);

    if (this.status() === 'PLAYING') {
      this.gameLoopId = requestAnimationFrame(this.gameLoop);
    }
  };

  private computeDeltaMultiplier(timestamp: number): number {
    if (this.lastFrameTime === null) {
      this.lastFrameTime = timestamp;
      return 1;
    }
    const elapsedMs = Math.max(0, timestamp - this.lastFrameTime);
    this.lastFrameTime = timestamp;
    return Math.min(elapsedMs / TARGET_FRAME_MS, MAX_DELTA_MULTIPLIER);
  }

  private stepFrame(dt: number, now: number): void {
    const nextPlayer = this.computeNextPlayer(dt);
    let nextScore = this.score();
    let nextFuel = this.fuel();
    let crashed = false;

    const spawnedEnemies: GameEntity[] = [];
    const { slices: nextSlices, distancePoints } = this.computeNextMap(dt, spawnedEnemies);
    nextScore += distancePoints;

    const nextEnemies = this.computeNextEnemies(dt, spawnedEnemies);
    const nextBullets = this.computeNextBullets(dt, nextPlayer, now);

    if (this.hasWallCollision(nextPlayer, nextSlices)) {
      crashed = true;
    }

    if (!crashed) {
      for (const bullet of nextBullets) {
        if (!bullet.active) continue;
        for (const enemy of nextEnemies) {
          if (!enemy.active) continue;
          if (this.isColliding(bullet, enemy, 2)) {
            bullet.active = false;
            enemy.active = false;
            nextScore += enemy.type === 'FUEL' ? 50 : 150;
            this.audio.play('explode');
            break;
          }
        }
      }

      for (const enemy of nextEnemies) {
        if (!enemy.active) continue;
        if (this.isColliding(nextPlayer, enemy, 10)) {
          if (enemy.type === 'FUEL') {
            enemy.active = false;
            nextFuel = 100;
            this.audio.play('refuel');
          } else {
            crashed = true;
            break;
          }
        }
      }
    }

    if (!crashed) {
      if (nextFuel <= 0) {
        crashed = true;
      } else {
        nextFuel = Math.max(0, nextFuel - 0.08 * dt);
        if (nextFuel > 0 && nextFuel < 20) {
          this.audio.play('lowFuel', { now });
        }
      }
    }

    const activeEnemies = nextEnemies.filter((enemy) => enemy.active);
    const activeBullets = nextBullets.filter((bullet) => bullet.active);

    if (nextPlayer !== this.player()) {
      this.player.set(nextPlayer);
    }
    if (nextScore !== this.score()) {
      this.score.set(nextScore);
    }
    this.fuel.set(nextFuel);
    this.riverSlices.set(nextSlices);
    this.enemies.set(activeEnemies);
    this.bullets.set(activeBullets);

    if (crashed) {
      this.audio.play('crash');
      this.setGameOver();
    }
  }

  private computeNextPlayer(dt: number): Player {
    const p = this.player();
    let currentSpeed = 0;

    if (this.keysPressed.has('ArrowLeft')) currentSpeed = -p.maxSpeed;
    if (this.keysPressed.has('ArrowRight')) currentSpeed = p.maxSpeed;

    let newX = p.x + currentSpeed * dt;
    if (newX < 0) newX = 0;
    if (newX > this.GAME_WIDTH - p.width) newX = this.GAME_WIDTH - p.width;

    return newX !== p.x ? { ...p, x: newX } : p;
  }

  private computeNextMap(
    dt: number,
    spawnedEnemies: GameEntity[],
  ): { slices: RiverSlice[]; distancePoints: number } {
    const scrollDelta = this.SCROLL_SPEED * dt;
    const slices = this.riverSlices()
      .map((slice) => ({ ...slice, y: slice.y + scrollDelta }))
      .filter((slice) => slice.y < this.GAME_HEIGHT);

    let distancePoints = 0;
    let highestSliceY = slices.length > 0 ? slices[slices.length - 1].y : this.GAME_HEIGHT;

    while (highestSliceY > -this.SLICE_HEIGHT) {
      const nextY = highestSliceY - this.SLICE_HEIGHT;
      const newSlice = this.createProceduralSlice(nextY, spawnedEnemies);
      slices.push(newSlice);
      highestSliceY = nextY;
      distancePoints += 1;
    }

    return { slices, distancePoints };
  }

  private computeNextEnemies(dt: number, spawnedEnemies: GameEntity[]): GameEntity[] {
    const scrollDelta = this.SCROLL_SPEED * dt;
    const moved = this.enemies()
      .map((enemy) => {
        let nextX = enemy.x;
        let nextSpeedX = enemy.speedX;
        if (enemy.type === 'ENEMY_HELI') {
          nextX += enemy.speedX * dt;
          if (nextX < 50 || nextX > this.GAME_WIDTH - 80) {
            nextSpeedX = -enemy.speedX;
          }
        }
        return {
          ...enemy,
          x: nextX,
          y: enemy.y + scrollDelta,
          speedX: nextSpeedX,
        };
      })
      .filter((enemy) => enemy.y < this.GAME_HEIGHT && enemy.active);

    return spawnedEnemies.length > 0 ? [...moved, ...spawnedEnemies] : moved;
  }

  private computeNextBullets(dt: number, player: Player, now: number): GameEntity[] {
    const bulletDelta = this.BULLET_SPEED * dt;
    const moved = this.bullets()
      .map((bullet) => ({ ...bullet, y: bullet.y - bulletDelta }))
      .filter((bullet) => bullet.y > -20 && bullet.active);

    if (this.keysPressed.has('Space') && now - this.lastShotTime >= SHOT_COOLDOWN_MS) {
      this.lastShotTime = now;
      this.audio.play('shoot');
      moved.push({
        id: this.nextEntityId++,
        type: 'BULLET',
        x: player.x + player.width / 2 - 3,
        y: player.y,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
      });
    }

    return moved;
  }

  private hasWallCollision(player: Player, slices: RiverSlice[]): boolean {
    const horizontalPadding = 12;
    const verticalPadding = 8;

    const collidingSlices = slices.filter(
      (s) =>
        player.y + player.height - verticalPadding > s.y &&
        player.y + verticalPadding < s.y + s.height,
    );

    for (const slice of collidingSlices) {
      const leftWallX = (this.GAME_WIDTH * slice.leftBank) / 100;
      const rightWallX = this.GAME_WIDTH - (this.GAME_WIDTH * slice.rightBank) / 100;

      const hitLeft = player.x + horizontalPadding < leftWallX;
      const hitRight = player.x + player.width - horizontalPadding > rightWallX;

      if (hitLeft || hitRight) {
        return true;
      }
    }

    return false;
  }

  private isColliding(a: BoundingBox, b: BoundingBox, padding: number): boolean {
    return (
      a.x + padding < b.x + b.width - padding &&
      a.x + a.width - padding > b.x + padding &&
      a.y + padding < b.y + b.height - padding &&
      a.y + a.height - padding > b.y + padding
    );
  }

  private generateInitialMap(): void {
    const slices: RiverSlice[] = [];
    const initialEnemies: GameEntity[] = [];
    const totalSlices = Math.ceil(this.GAME_HEIGHT / this.SLICE_HEIGHT) + 5;

    for (let i = 0; i < totalSlices; i++) {
      if (i < 10) {
        this.riverCenter = 50;
        this.riverWidth = 70;
      }
      const y = this.GAME_HEIGHT - i * this.SLICE_HEIGHT;
      slices.push(this.createProceduralSlice(y, i >= 10 ? initialEnemies : null));
    }
    this.riverSlices.set(slices);
    this.enemies.set(initialEnemies);
  }

  private createProceduralSlice(yPosition: number, enemySink: GameEntity[] | null): RiverSlice {
    const change = Math.random() * 2 - 1;
    this.riverTrend += change * 0.4;

    if (this.riverTrend > 1.5) this.riverTrend = 1.5;
    if (this.riverTrend < -1.5) this.riverTrend = -1.5;

    this.riverCenter += this.riverTrend;
    this.riverWidth += (Math.random() * 2 - 1) * 0.5;

    if (this.riverWidth < 25) this.riverWidth = 25;
    if (this.riverWidth > 85) this.riverWidth = 85;

    if (this.riverCenter - this.riverWidth / 2 < 5) this.riverCenter += 1;
    if (this.riverCenter + this.riverWidth / 2 > 95) this.riverCenter -= 1;

    const halfWidth = this.riverWidth / 2;
    const leftBank = Math.max(0, this.riverCenter - halfWidth);
    const rightBank = Math.max(0, 100 - (this.riverCenter + halfWidth));

    if (enemySink !== null && Math.random() < 0.04) {
      this.spawnEnemyAt(yPosition, leftBank, rightBank, enemySink);
    }

    return {
      id: this.nextSliceId++,
      y: yPosition,
      height: this.SLICE_HEIGHT,
      leftBank,
      rightBank,
    };
  }

  private spawnEnemyAt(
    y: number,
    leftBankPerc: number,
    rightBankPerc: number,
    enemySink: GameEntity[],
  ): void {
    const leftLimit = (this.GAME_WIDTH * leftBankPerc) / 100 + 10;
    const rightLimit = this.GAME_WIDTH - ((this.GAME_WIDTH * rightBankPerc) / 100 + 10);
    const safeZoneWidth = rightLimit - leftLimit;

    if (safeZoneWidth < 60) {
      return;
    }

    const rand = Math.random();
    let type: EntityType = 'ENEMY_SHIP';
    let width = 40;
    let height = 30;
    let speedX = 0;

    if (rand < 0.3) {
      type = 'FUEL';
      width = 30;
      height = 50;
    } else if (rand < 0.6) {
      type = 'ENEMY_HELI';
      width = 40;
      speedX = 2;
    }

    const x = leftLimit + Math.random() * (safeZoneWidth - width);

    enemySink.push({
      id: this.nextEntityId++,
      type,
      x,
      y,
      width,
      height,
      speedX,
      active: true,
    });
  }

  public handleKeyDown(e: KeyboardEvent): void {
    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.status() === 'PLAYING') {
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'Space') {
        e.preventDefault();
      }
      this.keysPressed.add(e.code);
    } else if (e.code === 'Enter') {
      e.preventDefault();
      this.startGame();
    }
  }

  public handleKeyUp(e: KeyboardEvent): void {
    this.keysPressed.delete(e.code);
  }

  public setVirtualInput(code: 'ArrowLeft' | 'ArrowRight' | 'Space', pressed: boolean): void {
    if (!pressed) {
      this.keysPressed.delete(code);
      return;
    }
    if (this.status() === 'PLAYING') {
      this.keysPressed.add(code);
    }
  }
}
