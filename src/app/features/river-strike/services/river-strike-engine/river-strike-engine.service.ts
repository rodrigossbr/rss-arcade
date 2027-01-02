import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { RiverStrikeDifficultiesData } from '../../data/river-strike-difficulties.data';
import { RiverStrikeStagesData } from '../../data/river-strike-stages.data';
import { BoundingBox } from '../../models/bounding-box.model';
import { RiverStrikeDifficultyConfig } from '../../models/difficulty-config.model';
import { RiverStrikeDifficulty } from '../../models/difficulty.model';
import { EntityType } from '../../models/entity-type.model';
import { GameEntity } from '../../models/game-entity.model';
import { GameOverReason } from '../../models/game-over-reason.model';
import { RiverStrikeStatus } from '../../models/game-status.model';
import { Player } from '../../models/player.model';
import { RiverSlice } from '../../models/river-slice.model';
import { RiverStrikeStageConfig } from '../../models/stage-config.model';
import { RiverStrikeSettingsStore } from '../../stores/river-strike-settings/river-strike-settings.store';
import { RiverStrikeAudioService } from '../audio/river-strike-audio.service';

const TARGET_FRAME_MS = 1000 / 60;
const MAX_DELTA_MULTIPLIER = 2.5;
const SHOT_COOLDOWN_MS = 230;
const INITIAL_SAFE_SLICES = 14;
const BRIDGE_APPROACH_SLICES = 8;
const BRIDGE_HEIGHT = 36;
const MIN_CHANNEL_PERCENT = 17;
const ENEMY_JET_SPEED = 5.2;
const HELI_SPEED = 2.1;

@Injectable({
  providedIn: 'root',
})
export class RiverStrikeEngineService implements OnDestroy {
  private readonly settingsStore = inject(RiverStrikeSettingsStore);
  private readonly audio = inject(RiverStrikeAudioService);

  public readonly GAME_WIDTH = 600;
  public readonly GAME_HEIGHT = 800;
  public readonly SLICE_HEIGHT = 20;
  public readonly BULLET_SPEED = 13;

  public readonly status = signal<RiverStrikeStatus>('IDLE');
  public readonly gameOverReason = signal<GameOverReason>(null);
  public readonly score = signal(0);
  public readonly highScore = computed(() => this.settingsStore.state().highScore);
  public readonly maxUnlockedStage = computed(() => this.settingsStore.state().maxUnlockedStage);
  public readonly difficulty = computed<RiverStrikeDifficulty>(
    () => this.settingsStore.state().difficulty ?? 'medium',
  );
  public readonly difficultyConfig = computed<RiverStrikeDifficultyConfig>(() =>
    RiverStrikeDifficultiesData.getDifficulty(this.difficulty()),
  );
  public readonly stageNumber = signal(1);
  public readonly currentStage = computed(() => RiverStrikeStagesData.getStage(this.stageNumber()));
  public readonly stageProgress = signal(0);
  public readonly lastStageBonus = signal(0);
  public readonly isMuted = this.audio.isMuted;
  public readonly fuel = signal(100);

  public readonly player = signal<Player>({
    x: 300 - 20,
    y: 650,
    width: 40,
    height: 30,
    speedX: 0,
    maxSpeed: 4.4,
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
  private riverWidth = 70;
  private riverTrend = 0;

  private stageSlicesScrolled = 0;
  private bridgeSpawned = false;
  private islandRemainingSlices = 0;
  private islandTotalSlices = 0;
  private islandCenter = 50;
  private slicesSinceLastFuel = 0;

  public ngOnDestroy(): void {
    this.stopGame();
  }

  public selectPreviewStage(stageNum: number): void {
    if (stageNum >= 1 && stageNum <= this.maxUnlockedStage()) {
      this.stageNumber.set(Math.floor(stageNum));
    }
  }

  public setDifficulty(difficulty: RiverStrikeDifficulty): void {
    this.settingsStore.updatePartialState({ difficulty });
  }

  public startGame(stageNum: number = this.stageNumber(), resetScore = true): void {
    const unlocked = this.maxUnlockedStage();
    const clampedStage = Math.max(1, Math.min(unlocked, Math.floor(stageNum)));

    this.cancelLoop();
    this.stageNumber.set(clampedStage);
    if (resetScore) {
      this.score.set(0);
    }
    this.fuel.set(100);
    this.gameOverReason.set(null);
    this.stageProgress.set(0);
    this.lastStageBonus.set(0);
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
    this.riverWidth = Math.max(66, this.currentStage().maxRiverWidth);
    this.riverTrend = 0;

    this.stageSlicesScrolled = 0;
    this.bridgeSpawned = false;
    this.islandRemainingSlices = 0;
    this.islandTotalSlices = 0;
    this.islandCenter = 50;
    this.slicesSinceLastFuel = 0;

    this.generateInitialMap();
    this.status.set('PLAYING');

    this.gameLoopId = requestAnimationFrame(this.gameLoop);
  }

  public nextStage(): void {
    if (this.stageNumber() < RiverStrikeStagesData.TOTAL_STAGES) {
      this.startGame(this.stageNumber() + 1, false);
    } else {
      this.startNewCampaign();
    }
  }

  public retryCurrentStage(): void {
    this.startGame(this.stageNumber(), true);
  }

  public startNewCampaign(): void {
    this.startGame(1, true);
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

  private persistHighScore(currentScore: number): void {
    if (currentScore > this.settingsStore.getState().highScore) {
      this.settingsStore.updatePartialState({ highScore: currentScore });
    }
  }

  private setGameOver(reason: GameOverReason): void {
    this.cancelLoop();
    this.keysPressed.clear();
    this.gameOverReason.set(reason);
    this.status.set('GAME_OVER');
    this.persistHighScore(this.score());
  }

  private finishStage(finalScore: number, fuelRemaining: number): void {
    this.cancelLoop();
    this.keysPressed.clear();

    const stage = this.currentStage();
    const diff = this.difficultyConfig();
    const bonus = Math.round(
      (500 * stage.stageNumber + Math.round(fuelRemaining * 5)) * diff.scoreMultiplier,
    );
    const totalScore = finalScore + bonus;

    this.lastStageBonus.set(bonus);
    this.score.set(totalScore);
    this.stageProgress.set(100);

    const nextUnlocked = Math.min(RiverStrikeStagesData.TOTAL_STAGES, stage.stageNumber + 1);
    const currentState = this.settingsStore.getState();
    this.settingsStore.updatePartialState({
      highScore: Math.max(currentState.highScore, totalScore),
      maxUnlockedStage: Math.max(currentState.maxUnlockedStage, nextUnlocked),
    });

    if (stage.stageNumber >= RiverStrikeStagesData.TOTAL_STAGES) {
      this.audio.play('victory');
      this.status.set('VICTORY');
    } else {
      this.audio.play('stageClear');
      this.status.set('STAGE_CLEAR');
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

  private computeScrollSpeed(
    stage: RiverStrikeStageConfig,
    diff: RiverStrikeDifficultyConfig,
  ): number {
    const baseSpeed = stage.scrollSpeed * diff.speedMultiplier;
    if (this.keysPressed.has('ArrowUp')) {
      return baseSpeed * 1.35;
    }
    if (this.keysPressed.has('ArrowDown')) {
      return baseSpeed * 0.7;
    }
    return baseSpeed;
  }

  private computeThrottleFuelFactor(): number {
    if (this.keysPressed.has('ArrowUp')) {
      return 1.2;
    }
    if (this.keysPressed.has('ArrowDown')) {
      return 0.9;
    }
    return 1;
  }

  private stepFrame(dt: number, now: number): void {
    const stage = this.currentStage();
    const diff = this.difficultyConfig();
    const scrollDelta = this.computeScrollSpeed(stage, diff) * dt;
    const nextPlayer = this.computeNextPlayer(dt);
    let nextScore = this.score();
    let nextFuel = this.fuel();
    let crashReason: GameOverReason = null;
    let stageCleared = false;

    const spawnedEnemies: GameEntity[] = [];
    const { slices: nextSlices, distancePoints } = this.computeNextMap(
      scrollDelta,
      stage,
      diff,
      spawnedEnemies,
    );
    nextScore += distancePoints;

    const nextEnemies = this.computeNextEnemies(dt, scrollDelta, nextSlices, spawnedEnemies);
    const nextBullets = this.computeNextBullets(dt, nextPlayer, now);

    if (this.hasWallCollision(nextPlayer, nextSlices)) {
      crashReason = 'COLLISION';
    }

    if (crashReason === null) {
      for (const bullet of nextBullets) {
        if (!bullet.active) continue;
        for (const enemy of nextEnemies) {
          if (!enemy.active) continue;
          if (this.isColliding(bullet, enemy, 2)) {
            bullet.active = false;
            enemy.hp -= 1;

            if (enemy.hp > 0) {
              this.audio.play('hit');
              break;
            }

            enemy.active = false;
            if (enemy.type === 'BRIDGE') {
              stageCleared = true;
              break;
            }

            nextScore += Math.round(this.getDestroyPoints(enemy.type) * diff.scoreMultiplier);
            this.audio.play('explode');
            break;
          }
        }
        if (stageCleared) break;
      }
    }

    if (crashReason === null && !stageCleared) {
      for (const enemy of nextEnemies) {
        if (!enemy.active) continue;
        const padding = enemy.type === 'FUEL' ? 4 : 8;
        if (this.isColliding(nextPlayer, enemy, padding)) {
          if (enemy.type === 'FUEL') {
            enemy.active = false;
            nextFuel = 100;
            this.audio.play('refuel');
          } else {
            crashReason = 'COLLISION';
            break;
          }
        }
      }
    }

    if (crashReason === null && !stageCleared) {
      if (nextFuel <= 0) {
        crashReason = 'OUT_OF_FUEL';
      } else {
        const fuelDrain =
          stage.fuelDrainPerFrame * diff.fuelDrainMultiplier * this.computeThrottleFuelFactor();
        nextFuel = Math.max(0, nextFuel - fuelDrain * dt);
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
    this.stageProgress.set(
      Math.min(100, Math.round((this.stageSlicesScrolled / stage.targetDistance) * 100)),
    );

    if (stageCleared) {
      this.finishStage(nextScore, nextFuel);
    } else if (crashReason !== null) {
      this.audio.play('crash');
      this.setGameOver(crashReason);
    }
  }

  private getDestroyPoints(type: EntityType): number {
    switch (type) {
      case 'FUEL':
        return 50;
      case 'ENEMY_HELI':
        return 200;
      case 'ENEMY_JET':
        return 300;
      default:
        return 150;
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
    scrollDelta: number,
    stage: RiverStrikeStageConfig,
    diff: RiverStrikeDifficultyConfig,
    spawnedEnemies: GameEntity[],
  ): { slices: RiverSlice[]; distancePoints: number } {
    const slices = this.riverSlices()
      .map((slice) => ({ ...slice, y: slice.y + scrollDelta }))
      .filter((slice) => slice.y < this.GAME_HEIGHT);

    let distancePoints = 0;
    let highestSliceY = slices.length > 0 ? slices[slices.length - 1].y : this.GAME_HEIGHT;

    while (highestSliceY > -this.SLICE_HEIGHT) {
      const nextY = highestSliceY - this.SLICE_HEIGHT;
      const newSlice = this.createProceduralSlice(nextY, stage, diff, spawnedEnemies, true);
      slices.push(newSlice);
      highestSliceY = nextY;
      distancePoints += 1;
      if (!this.bridgeSpawned) {
        this.stageSlicesScrolled += 1;
      }
    }

    return { slices, distancePoints };
  }

  private findSliceAtY(slices: RiverSlice[], targetY: number): RiverSlice | undefined {
    return slices.find((s) => targetY >= s.y && targetY < s.y + s.height);
  }

  private computeHeliBounds(enemy: GameEntity, slice: RiverSlice | undefined): [number, number] {
    if (!slice) {
      return [36, this.GAME_WIDTH - 36];
    }

    const leftBankX = (this.GAME_WIDTH * slice.leftBank) / 100;
    const rightBankX = this.GAME_WIDTH - (this.GAME_WIDTH * slice.rightBank) / 100;

    if (slice.islandStart !== undefined && slice.islandWidth !== undefined) {
      const islandLeftX = (this.GAME_WIDTH * slice.islandStart) / 100;
      const islandRightX = islandLeftX + (this.GAME_WIDTH * slice.islandWidth) / 100;
      const enemyCenterX = enemy.x + enemy.width / 2;
      const islandCenterX = (islandLeftX + islandRightX) / 2;

      if (enemyCenterX < islandCenterX) {
        return [leftBankX, islandLeftX];
      }
      return [islandRightX, rightBankX];
    }

    return [leftBankX, rightBankX];
  }

  private computeNextEnemies(
    dt: number,
    scrollDelta: number,
    slices: RiverSlice[],
    spawnedEnemies: GameEntity[],
  ): GameEntity[] {
    const moved = this.enemies()
      .map((enemy) => {
        let nextX = enemy.x;
        let nextSpeedX = enemy.speedX;
        let active = enemy.active;
        const nextY = enemy.y + scrollDelta;

        if (enemy.type === 'ENEMY_HELI') {
          const slice = this.findSliceAtY(slices, nextY + enemy.height / 2);
          const [boundLeft, boundRight] = this.computeHeliBounds(enemy, slice);
          const minX = boundLeft + 6;
          const maxX = Math.max(minX, boundRight - enemy.width - 6);

          nextX += enemy.speedX * dt;
          if (nextX <= minX) {
            nextX = minX;
            nextSpeedX = Math.abs(enemy.speedX || HELI_SPEED);
          } else if (nextX >= maxX) {
            nextX = maxX;
            nextSpeedX = -Math.abs(enemy.speedX || HELI_SPEED);
          }
        } else if (enemy.type === 'ENEMY_JET') {
          nextX += enemy.speedX * dt;
          if (nextX < -60 || nextX > this.GAME_WIDTH + 60) {
            active = false;
          }
        }

        return {
          ...enemy,
          x: nextX,
          y: nextY,
          speedX: nextSpeedX,
          active,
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
        hp: 1,
        maxHp: 1,
      });
    }

    return moved;
  }

  private hasWallCollision(player: Player, slices: RiverSlice[]): boolean {
    const horizontalPadding = 10;
    const verticalPadding = 6;
    const playerLeft = player.x + horizontalPadding;
    const playerRight = player.x + player.width - horizontalPadding;

    const collidingSlices = slices.filter(
      (s) =>
        player.y + player.height - verticalPadding > s.y &&
        player.y + verticalPadding < s.y + s.height,
    );

    for (const slice of collidingSlices) {
      const leftWallX = (this.GAME_WIDTH * slice.leftBank) / 100;
      const rightWallX = this.GAME_WIDTH - (this.GAME_WIDTH * slice.rightBank) / 100;

      if (playerLeft < leftWallX || playerRight > rightWallX) {
        return true;
      }

      if (slice.islandStart !== undefined && slice.islandWidth !== undefined) {
        const islandLeftX = (this.GAME_WIDTH * slice.islandStart) / 100;
        const islandRightX = islandLeftX + (this.GAME_WIDTH * slice.islandWidth) / 100;
        if (playerRight > islandLeftX && playerLeft < islandRightX) {
          return true;
        }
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
    const stage = this.currentStage();
    const diff = this.difficultyConfig();
    const totalSlices = Math.ceil(this.GAME_HEIGHT / this.SLICE_HEIGHT) + 5;

    for (let i = 0; i < totalSlices; i++) {
      if (i < INITIAL_SAFE_SLICES) {
        this.riverCenter = 50;
        this.riverWidth = Math.max(68, stage.maxRiverWidth);
      }
      const y = this.GAME_HEIGHT - i * this.SLICE_HEIGHT;
      slices.push(
        this.createProceduralSlice(
          y,
          stage,
          diff,
          i >= INITIAL_SAFE_SLICES ? initialEnemies : null,
          false,
        ),
      );
    }

    this.riverSlices.set(slices);
    this.enemies.set(initialEnemies);
  }

  private createProceduralSlice(
    yPosition: number,
    stage: RiverStrikeStageConfig,
    diff: RiverStrikeDifficultyConfig,
    enemySink: GameEntity[] | null,
    allowStageProgression: boolean,
  ): RiverSlice {
    const approachingBridge =
      allowStageProgression &&
      !this.bridgeSpawned &&
      this.stageSlicesScrolled >= stage.targetDistance - BRIDGE_APPROACH_SLICES;

    if (approachingBridge || this.bridgeSpawned) {
      this.islandRemainingSlices = 0;
      this.riverCenter += (50 - this.riverCenter) * 0.25;
      this.riverWidth += (56 - this.riverWidth) * 0.25;
      this.riverTrend = 0;
    } else {
      const change = Math.random() * 2 - 1;
      this.riverTrend += change * stage.trendVolatility;
      this.riverTrend = Math.max(-1.6, Math.min(1.6, this.riverTrend));

      this.riverCenter += this.riverTrend;
      this.riverWidth += (Math.random() * 2 - 1) * 0.55;

      const minWidth =
        this.islandRemainingSlices > 0 ? Math.max(58, stage.minRiverWidth) : stage.minRiverWidth;
      this.riverWidth = Math.max(minWidth, Math.min(stage.maxRiverWidth, this.riverWidth));
    }

    const halfWidth = this.riverWidth / 2;
    this.riverCenter = Math.max(halfWidth + 5, Math.min(95 - halfWidth, this.riverCenter));

    const leftBank = Math.max(5, this.riverCenter - halfWidth);
    const rightBank = Math.max(5, 100 - (this.riverCenter + halfWidth));

    if (
      allowStageProgression &&
      !this.bridgeSpawned &&
      this.stageSlicesScrolled >= stage.targetDistance &&
      enemySink !== null
    ) {
      this.bridgeSpawned = true;
      const leftWallX = (this.GAME_WIDTH * leftBank) / 100;
      const rightWallX = this.GAME_WIDTH - (this.GAME_WIDTH * rightBank) / 100;
      const bridgeHp = stage.bridgeHp + diff.extraBridgeHp;
      enemySink.push({
        id: this.nextEntityId++,
        type: 'BRIDGE',
        x: leftWallX,
        y: yPosition - 8,
        width: Math.max(100, rightWallX - leftWallX),
        height: BRIDGE_HEIGHT,
        speedX: 0,
        active: true,
        hp: bridgeHp,
        maxHp: bridgeHp,
      });

      return {
        id: this.nextSliceId++,
        y: yPosition,
        height: this.SLICE_HEIGHT,
        leftBank,
        rightBank,
        isBridgeRow: true,
      };
    }

    let islandStart: number | undefined;
    let islandWidth: number | undefined;

    if (
      stage.allowIslands &&
      !this.bridgeSpawned &&
      !approachingBridge &&
      enemySink !== null &&
      this.stageSlicesScrolled < stage.targetDistance - 24
    ) {
      if (
        this.islandRemainingSlices === 0 &&
        this.riverWidth >= 56 &&
        Math.random() < stage.islandChance
      ) {
        this.islandTotalSlices = 10 + Math.floor(Math.random() * 5);
        this.islandRemainingSlices = this.islandTotalSlices;
        this.islandCenter = this.riverCenter;
      }

      if (this.islandRemainingSlices > 0) {
        const elapsed = this.islandTotalSlices - this.islandRemainingSlices;
        const maxSafeIslandWidth = Math.max(0, this.riverWidth - MIN_CHANNEL_PERCENT * 2);
        const baseWidth = Math.min(16, maxSafeIslandWidth);
        const tapered =
          elapsed < 2 || this.islandRemainingSlices <= 2 ? baseWidth * 0.55 : baseWidth;

        if (tapered >= 8) {
          this.islandCenter = Math.max(
            leftBank + MIN_CHANNEL_PERCENT + tapered / 2,
            Math.min(100 - rightBank - MIN_CHANNEL_PERCENT - tapered / 2, this.islandCenter),
          );
          islandWidth = tapered;
          islandStart = this.islandCenter - tapered / 2;
        }
        this.islandRemainingSlices -= 1;
      }
    }

    const slice: RiverSlice = {
      id: this.nextSliceId++,
      y: yPosition,
      height: this.SLICE_HEIGHT,
      leftBank,
      rightBank,
      ...(islandStart !== undefined && islandWidth !== undefined
        ? { islandStart, islandWidth }
        : {}),
    };

    if (enemySink !== null && !this.bridgeSpawned) {
      this.slicesSinceLastFuel += 1;
      const forceFuel = this.slicesSinceLastFuel >= diff.fuelPitySlices;
      const spawnChance = Math.min(0.16, stage.spawnChance * diff.spawnMultiplier);
      if (forceFuel || Math.random() < spawnChance) {
        this.spawnEnemyAt(yPosition, slice, stage, diff, enemySink, forceFuel);
      }
    }

    return slice;
  }

  private pickSafeChannel(slice: RiverSlice): [number, number] {
    const leftBankX = (this.GAME_WIDTH * slice.leftBank) / 100;
    const rightBankX = this.GAME_WIDTH - (this.GAME_WIDTH * slice.rightBank) / 100;

    if (slice.islandStart !== undefined && slice.islandWidth !== undefined) {
      const islandLeftX = (this.GAME_WIDTH * slice.islandStart) / 100;
      const islandRightX = islandLeftX + (this.GAME_WIDTH * slice.islandWidth) / 100;
      const leftWidth = islandLeftX - leftBankX;
      const rightWidth = rightBankX - islandRightX;

      if (leftWidth >= 56 && rightWidth >= 56) {
        return Math.random() < 0.5 ? [leftBankX, islandLeftX] : [islandRightX, rightBankX];
      }
      return leftWidth >= rightWidth ? [leftBankX, islandLeftX] : [islandRightX, rightBankX];
    }

    return [leftBankX, rightBankX];
  }

  private spawnEnemyAt(
    y: number,
    slice: RiverSlice,
    stage: RiverStrikeStageConfig,
    diff: RiverStrikeDifficultyConfig,
    enemySink: GameEntity[],
    forceFuel: boolean,
  ): void {
    const [channelLeft, channelRight] = this.pickSafeChannel(slice);
    const leftLimit = channelLeft + 10;
    const rightLimit = channelRight - 10;
    const safeZoneWidth = rightLimit - leftLimit;

    if (safeZoneWidth < 46) {
      return;
    }

    let type: EntityType = 'ENEMY_SHIP';
    let width = 40;
    let height = 30;
    let speedX = 0;

    if (forceFuel) {
      type = 'FUEL';
      width = 30;
      height = 50;
      this.slicesSinceLastFuel = 0;
    } else {
      const rand = Math.random();
      const effectiveFuelRatio = Math.min(0.48, stage.fuelRatio * diff.fuelRatioMultiplier);
      if (rand < effectiveFuelRatio) {
        type = 'FUEL';
        width = 30;
        height = 50;
        this.slicesSinceLastFuel = 0;
      } else if (rand < effectiveFuelRatio + stage.heliRatio) {
        type = 'ENEMY_HELI';
        width = 40;
        const heliSpeed = HELI_SPEED * diff.speedMultiplier;
        speedX = Math.random() < 0.5 ? heliSpeed : -heliSpeed;
      } else if (rand < effectiveFuelRatio + stage.heliRatio + stage.jetRatio) {
        type = 'ENEMY_JET';
        width = 42;
        height = 24;
        const fromLeft = Math.random() < 0.5;
        const jetSpeed = ENEMY_JET_SPEED * diff.speedMultiplier;
        speedX = fromLeft ? jetSpeed : -jetSpeed;
        enemySink.push({
          id: this.nextEntityId++,
          type,
          x: fromLeft ? -width : this.GAME_WIDTH + 4,
          y,
          width,
          height,
          speedX,
          active: true,
          hp: 1,
          maxHp: 1,
        });
        return;
      }
    }

    const x = leftLimit + Math.random() * Math.max(0, safeZoneWidth - width);

    enemySink.push({
      id: this.nextEntityId++,
      type,
      x,
      y,
      width,
      height,
      speedX,
      active: true,
      hp: 1,
      maxHp: 1,
    });
  }

  public handleKeyDown(e: KeyboardEvent): void {
    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.status() === 'PLAYING') {
      if (
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }
      this.keysPressed.add(e.code);
    } else if (e.code === 'Enter') {
      e.preventDefault();
      const currentStatus = this.status();
      if (currentStatus === 'STAGE_CLEAR') {
        this.nextStage();
      } else if (currentStatus === 'VICTORY') {
        this.startNewCampaign();
      } else {
        this.startGame(this.stageNumber(), true);
      }
    }
  }

  public handleKeyUp(e: KeyboardEvent): void {
    this.keysPressed.delete(e.code);
  }

  public setVirtualInput(
    code: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Space',
    pressed: boolean,
  ): void {
    if (!pressed) {
      this.keysPressed.delete(code);
      return;
    }
    if (this.status() === 'PLAYING') {
      this.keysPressed.add(code);
    }
  }
}
