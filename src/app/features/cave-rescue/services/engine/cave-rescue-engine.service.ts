import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { CaveRescueDifficultiesData } from '../../data/cave-rescue-difficulties.data';
import { CaveRescueStagesData } from '../../data/cave-rescue-stages.data';
import { CaveRescueConstants } from '../../models/cave-constants.model';
import { CaveRescueDifficultyConfig } from '../../models/difficulty-config.model';
import { CaveRescueDifficulty } from '../../models/difficulty.model';
import { CaveDynamiteEntity } from '../../models/dynamite-entity.model';
import { CaveEnemyEntity } from '../../models/enemy-entity.model';
import { CaveExplosionEffect } from '../../models/explosion-effect.model';
import { CaveRescueStatus } from '../../models/game-status.model';
import { CaveRescueInputKey } from '../../models/input-key.model';
import { CaveLaserBeam } from '../../models/laser-beam.model';
import { CavePlayerState } from '../../models/player-state.model';
import { CaveRenderSnapshot } from '../../models/render-snapshot.model';
import { CaveRoomDefinition } from '../../models/room-definition.model';
import { CaveStageDefinition } from '../../models/stage-definition.model';
import { CaveRescueSettingsStore } from '../../stores/cave-rescue-settings/cave-rescue-settings.store';
import { CaveRescueAudioService } from '../audio/cave-rescue-audio.service';

const PLAYER_WIDTH = 24;
const PLAYER_HEIGHT = 30;
const GRAVITY = 460;
const THRUST_ACCEL = 640;
const MAX_FALL_SPEED = 260;
const MAX_RISE_SPEED = -230;
const MOVE_SPEED = 190;
const LASER_RANGE = 180;
const LASER_COOLDOWN = 0.22;
const LASER_DURATION = 0.1;
const DYNAMITE_FUSE = 1.3;
const BLAST_RADIUS = 92;
const SELF_BLAST_RADIUS = 54;
const BARRIER_MAX_HITS = 5;
const BASE_POWER_DRAIN = 2.9;
const THRUST_POWER_DRAIN = 1.7;
const INVULNERABLE_TIME = 1.6;
const MAX_DT_SEC = 0.05;

@Injectable({
  providedIn: 'root',
})
export class CaveRescueEngineService implements OnDestroy {
  private readonly settingsStore = inject(CaveRescueSettingsStore);
  private readonly audio = inject(CaveRescueAudioService);

  public readonly status = signal<CaveRescueStatus>('idle');
  public readonly score = signal(0);
  public readonly highScore = computed(() => this.settingsStore.state().highScore);
  public readonly maxUnlockedStage = computed(() => this.settingsStore.state().maxUnlockedStage);
  public readonly difficulty = computed<CaveRescueDifficulty>(
    () => this.settingsStore.state().difficulty ?? 'medium',
  );
  public readonly difficultyConfig = computed<CaveRescueDifficultyConfig>(() =>
    CaveRescueDifficultiesData.getDifficulty(this.difficulty()),
  );
  public readonly stageNumber = signal(1);
  public readonly currentStage = computed<CaveStageDefinition>(() =>
    CaveRescueStagesData.getStage(this.stageNumber()),
  );
  public readonly lives = signal(4);
  public readonly dynamite = signal(6);
  public readonly power = signal(100);
  public readonly roomsVisited = signal(1);
  public readonly totalRooms = computed(() => this.currentStage().rooms.length);
  public readonly lastStageBonus = signal(0);
  public readonly isMuted = this.audio.isMuted;

  private readonly keysPressed = new Set<CaveRescueInputKey>();
  private frameCallback: ((snapshot: CaveRenderSnapshot) => void) | null = null;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;
  private elapsed = 0;
  private shakeTimer = 0;
  private laserCooldown = 0;
  private nextEntityId = 1;

  private currentRoomCol = 0;
  private currentRoomRow = 0;
  private roomEntryX = 120;
  private roomEntryY = 80;

  private roomGrids = new Map<string, string[][]>();
  private roomDarkState = new Map<string, boolean>();
  private visitedRooms = new Set<string>();
  private barrierHits = new Map<string, number>();
  private lanternPositions = new Map<string, { x: number; y: number; intact: boolean }>();
  private minerPosByRoom = new Map<string, { x: number; y: number }>();

  private player: CavePlayerState = this.createDefaultPlayer(120, 80);
  private enemies: CaveEnemyEntity[] = [];
  private dynamites: CaveDynamiteEntity[] = [];
  private explosions: CaveExplosionEffect[] = [];
  private laser: CaveLaserBeam | null = null;

  public constructor() {
    this.loadStageWorld(1);
  }

  public ngOnDestroy(): void {
    this.stopGame();
  }

  public registerFrameCallback(cb: ((snapshot: CaveRenderSnapshot) => void) | null): void {
    this.frameCallback = cb;
    this.emitSnapshot();
  }

  public selectPreviewStage(stageNum: number): void {
    if (stageNum >= 1 && stageNum <= this.maxUnlockedStage()) {
      const clamped = Math.floor(stageNum);
      this.stageNumber.set(clamped);
      this.loadStageWorld(clamped);
      this.emitSnapshot();
    }
  }

  public setDifficulty(difficulty: CaveRescueDifficulty): void {
    this.settingsStore.updatePartialState({ difficulty });
    if (this.status() === 'idle') {
      const cfg = CaveRescueDifficultiesData.getDifficulty(difficulty);
      this.lives.set(cfg.lives);
      this.dynamite.set(cfg.dynamite);
    }
  }

  public startStage(stageNum: number = this.stageNumber(), resetScore = true): void {
    const unlocked = this.maxUnlockedStage();
    const clampedStage = Math.max(1, Math.min(unlocked, Math.floor(stageNum)));
    const diff = this.difficultyConfig();

    this.cancelLoop();
    this.stageNumber.set(clampedStage);
    if (resetScore) {
      this.score.set(0);
    }
    this.lives.set(diff.lives);
    this.dynamite.set(diff.dynamite);
    this.power.set(100);
    this.lastStageBonus.set(0);
    this.keysPressed.clear();
    this.elapsed = 0;
    this.shakeTimer = 0;
    this.laserCooldown = 0;

    this.loadStageWorld(clampedStage);
    this.status.set('playing');
    this.emitSnapshot();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public startNewExpedition(): void {
    this.startStage(1, true);
  }

  public nextStage(): void {
    if (this.stageNumber() < CaveRescueStagesData.TOTAL_STAGES) {
      this.startStage(this.stageNumber() + 1, false);
    } else {
      this.startNewExpedition();
    }
  }

  public retryCurrentStage(): void {
    this.startStage(this.stageNumber(), true);
  }

  public togglePause(): void {
    if (this.status() === 'playing') {
      this.cancelLoop();
      this.keysPressed.clear();
      this.status.set('paused');
      this.emitSnapshot();
    } else if (this.status() === 'paused') {
      this.status.set('playing');
      this.lastTimestamp = null;
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  public stopGame(): void {
    this.cancelLoop();
    this.keysPressed.clear();
    this.status.set('idle');
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  public plantDynamite(): void {
    if (this.status() !== 'playing') {
      return;
    }
    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    const hasActiveInRoom = this.dynamites.some((item) => item.roomKey === key);
    if (this.dynamite() <= 0 || hasActiveInRoom) {
      return;
    }
    this.dynamite.update((count) => Math.max(0, count - 1));
    this.dynamites.push({
      id: this.nextEntityId++,
      roomKey: key,
      x: this.player.x + this.player.width / 2,
      y: this.player.y + this.player.height - 6,
      fuseRemaining: DYNAMITE_FUSE,
    });
    this.audio.play('plantTnt');
    this.emitSnapshot();
  }

  public handleKeyDown(event: KeyboardEvent): void {
    if (event.code === 'KeyM') {
      this.toggleMute();
      return;
    }
    if (event.code === 'KeyP') {
      this.togglePause();
      return;
    }
    if (event.code === 'KeyR' && (this.status() === 'playing' || this.status() === 'paused')) {
      event.preventDefault();
      this.retryCurrentStage();
      return;
    }

    if (this.status() !== 'playing') {
      if (event.code === 'Enter') {
        event.preventDefault();
        const st = this.status();
        if (st === 'stage-clear') {
          this.nextStage();
        } else if (st === 'victory') {
          this.startNewExpedition();
        } else if (st === 'paused') {
          this.togglePause();
        } else {
          this.startStage(this.stageNumber(), true);
        }
      }
      return;
    }

    const mapped = this.mapKeyCode(event.code);
    if (mapped) {
      event.preventDefault();
      if (mapped === 'down') {
        this.plantDynamite();
        return;
      }
      this.keysPressed.add(mapped);
    }
  }

  public handleKeyUp(event: KeyboardEvent): void {
    const mapped = this.mapKeyCode(event.code);
    if (mapped) {
      this.keysPressed.delete(mapped);
    }
  }

  public setVirtualInput(key: CaveRescueInputKey, pressed: boolean): void {
    if (key === 'down') {
      if (pressed && this.status() === 'playing') {
        this.plantDynamite();
      }
      return;
    }
    if (!pressed) {
      this.keysPressed.delete(key);
      return;
    }
    if (this.status() === 'playing') {
      this.keysPressed.add(key);
    }
  }

  public stepSimulation(dtSec: number): void {
    if (this.status() !== 'playing') {
      return;
    }

    const clampedDt = Math.max(0.001, Math.min(MAX_DT_SEC, dtSec));
    this.elapsed += clampedDt;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);
    }
    if (this.laserCooldown > 0) {
      this.laserCooldown = Math.max(0, this.laserCooldown - clampedDt);
    }
    if (this.laser) {
      this.laser.timer -= clampedDt;
      if (this.laser.timer <= 0) {
        this.laser = null;
      }
    }

    this.updateExplosions(clampedDt);
    this.updatePlayer(clampedDt);
    if (this.status() !== 'playing') {
      this.emitSnapshot();
      return;
    }

    if (this.keysPressed.has('laser') && this.laserCooldown <= 0) {
      this.fireLaser();
    }

    this.updateDynamites(clampedDt);
    this.updateEnemies(clampedDt);
    this.checkHazardsAndMiner();

    const diff = this.difficultyConfig();
    const drainRate =
      (BASE_POWER_DRAIN + (this.player.thrusting ? THRUST_POWER_DRAIN : 0)) *
      diff.powerDrainMultiplier;
    const nextPower = Math.max(0, this.power() - drainRate * clampedDt);
    this.power.set(nextPower);

    if (nextPower <= 0 && this.status() === 'playing') {
      this.hurtPlayer();
      if (this.status() === 'playing') {
        this.power.set(100);
      }
    }

    this.emitSnapshot();
  }

  public getCurrentSnapshot(): CaveRenderSnapshot {
    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    const grid = this.roomGrids.get(key) ?? [];
    return {
      stage: this.currentStage(),
      roomKey: key,
      grid,
      isDark: this.roomDarkState.get(key) ?? false,
      player: { ...this.player },
      enemies: this.enemies.filter((item) => item.roomKey === key && item.alive),
      dynamites: this.dynamites.filter((item) => item.roomKey === key),
      explosions: this.explosions,
      laser: this.laser ? { ...this.laser } : null,
      minerPos: this.minerPosByRoom.get(key) ?? null,
      lanternPos: this.lanternPositions.get(key) ?? null,
      elapsed: this.elapsed,
      shakeTimer: this.shakeTimer,
    };
  }

  private readonly loop = (timestamp: number): void => {
    if (this.status() !== 'playing') {
      return;
    }
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      this.rafId = requestAnimationFrame(this.loop);
      return;
    }
    const dtSec = Math.min(MAX_DT_SEC, Math.max(0, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;
    this.stepSimulation(dtSec);

    if (this.status() === 'playing') {
      this.rafId = requestAnimationFrame(this.loop);
    }
  };

  private cancelLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = null;
  }

  private emitSnapshot(): void {
    this.frameCallback?.(this.getCurrentSnapshot());
  }

  private roomKey(col: number, row: number): string {
    return `${col},${row}`;
  }

  private findRoomDef(
    stage: CaveStageDefinition,
    col: number,
    row: number,
  ): CaveRoomDefinition | undefined {
    return stage.rooms.find((room) => room.col === col && room.row === row);
  }

  private createDefaultPlayer(x: number, y: number): CavePlayerState {
    return {
      x,
      y,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      vx: 0,
      vy: 0,
      facing: 1,
      thrusting: false,
      onGround: false,
      invulnerableTimer: 0,
      rotorAngle: 0,
    };
  }

  private loadStageWorld(stageNum: number): void {
    const stage = CaveRescueStagesData.getStage(stageNum);
    this.roomGrids.clear();
    this.roomDarkState.clear();
    this.visitedRooms.clear();
    this.barrierHits.clear();
    this.lanternPositions.clear();
    this.minerPosByRoom.clear();
    this.enemies = [];
    this.dynamites = [];
    this.explosions = [];
    this.laser = null;

    this.currentRoomCol = stage.startRoomCol;
    this.currentRoomRow = stage.startRoomRow;
    let spawnX = 120;
    let spawnY = 80;

    for (const room of stage.rooms) {
      const key = this.roomKey(room.col, room.row);
      const grid = room.grid.map((rowStr) => rowStr.split(''));
      this.roomDarkState.set(key, Boolean(room.startsDark));

      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          const ch = grid[r][c];
          const px = c * CaveRescueConstants.TILE_SIZE;
          const py = r * CaveRescueConstants.TILE_SIZE;

          if (ch === 'P') {
            spawnX = px + (CaveRescueConstants.TILE_SIZE - PLAYER_WIDTH) / 2;
            spawnY = py + (CaveRescueConstants.TILE_SIZE - PLAYER_HEIGHT) / 2;
            grid[r][c] = '.';
          } else if (ch === 'M') {
            this.minerPosByRoom.set(key, { x: px + 20, y: py + 20 });
            grid[r][c] = '.';
          } else if (ch === 'I') {
            this.lanternPositions.set(key, { x: px + 20, y: py + 20, intact: true });
            grid[r][c] = '.';
          } else if (ch === 'b' || ch === 's' || ch === 'n' || ch === 'k') {
            this.enemies.push(this.createEnemy(ch, key, px, py));
            grid[r][c] = '.';
          }
        }
      }

      this.roomGrids.set(key, grid);
    }

    const startKey = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    this.visitedRooms.add(startKey);
    this.roomsVisited.set(this.visitedRooms.size);
    this.roomEntryX = spawnX;
    this.roomEntryY = spawnY;
    this.player = this.createDefaultPlayer(spawnX, spawnY);
  }

  private createEnemy(
    ch: 'b' | 's' | 'n' | 'k',
    roomKey: string,
    px: number,
    py: number,
  ): CaveEnemyEntity {
    const type = ch === 'b' ? 'bat' : ch === 's' ? 'spider' : ch === 'n' ? 'snake' : 'beetle';
    const speed = type === 'beetle' ? 115 : type === 'bat' ? 90 : type === 'snake' ? 58 : 48;
    return {
      id: this.nextEntityId++,
      type,
      roomKey,
      x: px + 6,
      y: py + 6,
      baseX: px + 6,
      baseY: py + 6,
      width: 28,
      height: 24,
      vx: type === 'spider' ? 0 : speed,
      vy: type === 'spider' ? speed : 0,
      phase: Math.random() * Math.PI * 2,
      alive: true,
    };
  }

  private isSolidTile(ch: string | undefined): boolean {
    return ch === '#' || ch === 'B';
  }

  private getTileAt(roomKey: string, col: number, row: number): string | undefined {
    const grid = this.roomGrids.get(roomKey);
    if (!grid || row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
      return undefined;
    }
    return grid[row][col];
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    if (p.invulnerableTimer > 0) {
      p.invulnerableTimer = Math.max(0, p.invulnerableTimer - dt);
    }

    let vx = 0;
    if (this.keysPressed.has('left')) {
      vx = -MOVE_SPEED;
      p.facing = -1;
    } else if (this.keysPressed.has('right')) {
      vx = MOVE_SPEED;
      p.facing = 1;
    }
    p.vx = vx;

    p.thrusting = this.keysPressed.has('up');
    if (p.thrusting) {
      p.vy = Math.max(MAX_RISE_SPEED, p.vy - THRUST_ACCEL * dt);
    } else {
      p.vy = Math.min(MAX_FALL_SPEED, p.vy + GRAVITY * dt);
    }
    p.rotorAngle += (p.thrusting ? 34 : 10) * dt;

    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);

    p.x += p.vx * dt;
    this.resolveHorizontalCollisions(key, p);

    p.y += p.vy * dt;
    p.onGround = false;
    this.resolveVerticalCollisions(key, p);

    this.checkRoomTransition(p);
  }

  private resolveHorizontalCollisions(roomKey: string, p: CavePlayerState): void {
    const ts = CaveRescueConstants.TILE_SIZE;
    const topRow = Math.floor((p.y + 3) / ts);
    const bottomRow = Math.floor((p.y + p.height - 3) / ts);

    if (p.vx > 0) {
      const rightCol = Math.floor((p.x + p.width) / ts);
      for (let r = topRow; r <= bottomRow; r++) {
        if (this.isSolidTile(this.getTileAt(roomKey, rightCol, r))) {
          p.x = rightCol * ts - p.width - 0.01;
          p.vx = 0;
          break;
        }
      }
    } else if (p.vx < 0) {
      const leftCol = Math.floor(p.x / ts);
      for (let r = topRow; r <= bottomRow; r++) {
        if (this.isSolidTile(this.getTileAt(roomKey, leftCol, r))) {
          p.x = (leftCol + 1) * ts + 0.01;
          p.vx = 0;
          break;
        }
      }
    }
  }

  private resolveVerticalCollisions(roomKey: string, p: CavePlayerState): void {
    const ts = CaveRescueConstants.TILE_SIZE;
    const leftCol = Math.floor((p.x + 3) / ts);
    const rightCol = Math.floor((p.x + p.width - 3) / ts);

    if (p.vy > 0) {
      const bottomRow = Math.floor((p.y + p.height) / ts);
      for (let c = leftCol; c <= rightCol; c++) {
        if (this.isSolidTile(this.getTileAt(roomKey, c, bottomRow))) {
          p.y = bottomRow * ts - p.height - 0.01;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }
    } else if (p.vy < 0) {
      const topRow = Math.floor(p.y / ts);
      for (let c = leftCol; c <= rightCol; c++) {
        if (this.isSolidTile(this.getTileAt(roomKey, c, topRow))) {
          p.y = (topRow + 1) * ts + 0.01;
          p.vy = 0;
          break;
        }
      }
    }
  }

  private checkRoomTransition(p: CavePlayerState): void {
    const stage = this.currentStage();
    if (p.x + p.width / 2 < 0) {
      if (this.findRoomDef(stage, this.currentRoomCol - 1, this.currentRoomRow)) {
        this.currentRoomCol -= 1;
        p.x = CaveRescueConstants.WIDTH - p.width - 10;
        this.onEnterRoom(p.x, p.y);
      } else {
        p.x = 0;
      }
    } else if (p.x + p.width / 2 > CaveRescueConstants.WIDTH) {
      if (this.findRoomDef(stage, this.currentRoomCol + 1, this.currentRoomRow)) {
        this.currentRoomCol += 1;
        p.x = 10;
        this.onEnterRoom(p.x, p.y);
      } else {
        p.x = CaveRescueConstants.WIDTH - p.width;
      }
    } else if (p.y + p.height / 2 < 0) {
      if (this.findRoomDef(stage, this.currentRoomCol, this.currentRoomRow - 1)) {
        this.currentRoomRow -= 1;
        p.y = CaveRescueConstants.HEIGHT - p.height - 14;
        this.onEnterRoom(p.x, p.y);
      } else {
        p.y = 0;
        p.vy = 0;
      }
    } else if (p.y + p.height / 2 > CaveRescueConstants.HEIGHT) {
      if (this.findRoomDef(stage, this.currentRoomCol, this.currentRoomRow + 1)) {
        this.currentRoomRow += 1;
        p.y = 14;
        this.onEnterRoom(p.x, p.y);
      } else {
        p.y = CaveRescueConstants.HEIGHT - p.height;
        p.vy = 0;
      }
    }
  }

  private onEnterRoom(x: number, y: number): void {
    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    this.visitedRooms.add(key);
    this.roomsVisited.set(this.visitedRooms.size);
    this.roomEntryX = x;
    this.roomEntryY = y;
    this.laser = null;
  }

  private fireLaser(): void {
    this.laserCooldown = LASER_COOLDOWN;
    this.audio.play('laser');

    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    const startX = this.player.x + (this.player.facing === 1 ? this.player.width : 0);
    const startY = this.player.y + 10;
    const step = 8 * this.player.facing;
    let endX = startX;
    const diff = this.difficultyConfig();
    const lantern = this.lanternPositions.get(key);

    for (let dist = 0; dist < LASER_RANGE; dist += 8) {
      endX += step;
      if (endX < 0 || endX > CaveRescueConstants.WIDTH) {
        break;
      }

      if (lantern && lantern.intact && Math.hypot(endX - lantern.x, startY - lantern.y) < 18) {
        lantern.intact = false;
        this.roomDarkState.set(key, true);
        this.audio.play('lightOut');
        break;
      }

      const hitEnemy = this.enemies.find(
        (enemy) =>
          enemy.roomKey === key &&
          enemy.alive &&
          endX >= enemy.x &&
          endX <= enemy.x + enemy.width &&
          startY >= enemy.y &&
          startY <= enemy.y + enemy.height,
      );
      if (hitEnemy) {
        hitEnemy.alive = false;
        this.score.update((s) => s + Math.round(100 * diff.scoreMultiplier));
        this.audio.play('enemyHit');
        break;
      }

      const col = Math.floor(endX / CaveRescueConstants.TILE_SIZE);
      const row = Math.floor(startY / CaveRescueConstants.TILE_SIZE);
      const tile = this.getTileAt(key, col, row);
      if (tile === '#' || tile === 'L') {
        break;
      }
      if (tile === 'B') {
        const hitKey = `${key}:${col},${row}`;
        const hits = (this.barrierHits.get(hitKey) ?? 0) + 1;
        this.barrierHits.set(hitKey, hits);
        if (hits >= BARRIER_MAX_HITS) {
          this.clearTile(key, col, row);
          this.audio.play('enemyHit');
        }
        break;
      }
    }

    this.laser = { x1: startX, y1: startY, x2: endX, y2: startY, timer: LASER_DURATION };
  }

  private clearTile(roomKey: string, col: number, row: number): void {
    const grid = this.roomGrids.get(roomKey);
    if (grid && grid[row] && grid[row][col] !== undefined) {
      grid[row][col] = '.';
    }
  }

  private updateDynamites(dt: number): void {
    const remaining: CaveDynamiteEntity[] = [];
    for (const tnt of this.dynamites) {
      tnt.fuseRemaining -= dt;
      if (tnt.fuseRemaining <= 0) {
        this.detonateDynamite(tnt);
      } else {
        remaining.push(tnt);
      }
    }
    this.dynamites = remaining;
  }

  private detonateDynamite(tnt: CaveDynamiteEntity): void {
    const ts = CaveRescueConstants.TILE_SIZE;
    const diff = this.difficultyConfig();
    this.audio.play('explode');
    this.shakeTimer = 0.35;
    this.explosions.push({
      x: tnt.x,
      y: tnt.y,
      radius: BLAST_RADIUS,
      timer: 0.42,
      maxTimer: 0.42,
    });

    const grid = this.roomGrids.get(tnt.roomKey);
    if (grid) {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === 'B') {
            const cx = c * ts + ts / 2;
            const cy = r * ts + ts / 2;
            if (Math.hypot(cx - tnt.x, cy - tnt.y) <= BLAST_RADIUS) {
              grid[r][c] = '.';
            }
          }
        }
      }
    }

    for (const enemy of this.enemies) {
      if (enemy.roomKey === tnt.roomKey && enemy.alive) {
        const ex = enemy.x + enemy.width / 2;
        const ey = enemy.y + enemy.height / 2;
        if (Math.hypot(ex - tnt.x, ey - tnt.y) <= BLAST_RADIUS) {
          enemy.alive = false;
          this.score.update((s) => s + Math.round(150 * diff.scoreMultiplier));
        }
      }
    }

    const currentKey = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    if (currentKey === tnt.roomKey) {
      const px = this.player.x + this.player.width / 2;
      const py = this.player.y + this.player.height / 2;
      if (Math.hypot(px - tnt.x, py - tnt.y) <= SELF_BLAST_RADIUS) {
        this.hurtPlayer();
      }
    }
  }

  private updateExplosions(dt: number): void {
    this.explosions = this.explosions
      .map((item) => ({ ...item, timer: item.timer - dt }))
      .filter((item) => item.timer > 0);
  }

  private updateEnemies(dt: number): void {
    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    const speedMult = this.difficultyConfig().enemySpeedMultiplier;
    const ts = CaveRescueConstants.TILE_SIZE;

    for (const enemy of this.enemies) {
      if (enemy.roomKey !== key || !enemy.alive) {
        continue;
      }

      if (enemy.type === 'spider') {
        enemy.y += enemy.vy * speedMult * dt;
        const topLimit = Math.max(ts, enemy.baseY - 40);
        const bottomLimit = Math.min(CaveRescueConstants.HEIGHT - ts * 2, enemy.baseY + 80);
        if (enemy.y <= topLimit) {
          enemy.y = topLimit;
          enemy.vy = Math.abs(enemy.vy);
        } else if (enemy.y >= bottomLimit) {
          enemy.y = bottomLimit;
          enemy.vy = -Math.abs(enemy.vy);
        }
      } else {
        enemy.x += enemy.vx * speedMult * dt;
        const probeCol = Math.floor((enemy.vx > 0 ? enemy.x + enemy.width : enemy.x) / ts);
        const probeRow = Math.floor((enemy.y + enemy.height / 2) / ts);
        const blocked = this.isSolidTile(this.getTileAt(key, probeCol, probeRow));
        const maxOffset = enemy.type === 'beetle' ? 140 : 100;
        if (
          blocked ||
          Math.abs(enemy.x - enemy.baseX) >= maxOffset ||
          enemy.x <= ts ||
          enemy.x + enemy.width >= CaveRescueConstants.WIDTH - ts
        ) {
          enemy.vx = -enemy.vx;
        }
        if (enemy.type === 'bat') {
          enemy.y = enemy.baseY + Math.sin(this.elapsed * 5 + enemy.phase) * 14;
        }
      }
    }
  }

  private checkHazardsAndMiner(): void {
    const key = this.roomKey(this.currentRoomCol, this.currentRoomRow);
    const p = this.player;

    const miner = this.minerPosByRoom.get(key);
    if (miner) {
      const px = p.x + p.width / 2;
      const py = p.y + p.height / 2;
      if (Math.hypot(px - miner.x, py - miner.y) < 30) {
        this.completeStage();
        return;
      }
    }

    if (p.invulnerableTimer > 0) {
      return;
    }

    const ts = CaveRescueConstants.TILE_SIZE;
    const minCol = Math.floor((p.x + 4) / ts);
    const maxCol = Math.floor((p.x + p.width - 4) / ts);
    const minRow = Math.floor((p.y + 4) / ts);
    const maxRow = Math.floor((p.y + p.height - 4) / ts);

    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        const tile = this.getTileAt(key, c, r);
        if (tile === 'L' || tile === 'W') {
          this.hurtPlayer();
          return;
        }
      }
    }

    for (const enemy of this.enemies) {
      if (enemy.roomKey !== key || !enemy.alive) {
        continue;
      }
      if (
        p.x + 4 < enemy.x + enemy.width - 4 &&
        p.x + p.width - 4 > enemy.x + 4 &&
        p.y + 4 < enemy.y + enemy.height - 4 &&
        p.y + p.height - 4 > enemy.y + 4
      ) {
        this.hurtPlayer();
        return;
      }
    }
  }

  private hurtPlayer(): void {
    const remainingLives = this.lives() - 1;
    this.lives.set(Math.max(0, remainingLives));
    if (remainingLives <= 0) {
      this.cancelLoop();
      this.keysPressed.clear();
      this.audio.play('gameOver');
      this.status.set('game-over');
      this.persistProgress(this.score(), this.stageNumber());
      return;
    }

    this.audio.play('hurt');
    this.player.x = this.roomEntryX;
    this.player.y = this.roomEntryY;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invulnerableTimer = INVULNERABLE_TIME;
  }

  private completeStage(): void {
    this.cancelLoop();
    this.keysPressed.clear();

    const diff = this.difficultyConfig();
    const bonus = Math.round(
      (this.stageNumber() * 400 + Math.round(this.power() * 8) + this.dynamite() * 50) *
        diff.scoreMultiplier,
    );
    const totalScore = this.score() + bonus;

    this.lastStageBonus.set(bonus);
    this.score.set(totalScore);

    const nextUnlocked = Math.min(CaveRescueStagesData.TOTAL_STAGES, this.stageNumber() + 1);
    this.persistProgress(totalScore, nextUnlocked);

    if (this.stageNumber() >= CaveRescueStagesData.TOTAL_STAGES) {
      this.audio.play('victory');
      this.status.set('victory');
    } else {
      this.audio.play('stageClear');
      this.status.set('stage-clear');
    }
  }

  private persistProgress(totalScore: number, unlockedStage: number): void {
    const current = this.settingsStore.getState();
    this.settingsStore.updatePartialState({
      highScore: Math.max(current.highScore, totalScore),
      maxUnlockedStage: Math.max(current.maxUnlockedStage, unlockedStage),
    });
  }

  private mapKeyCode(code: string): CaveRescueInputKey | null {
    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        return 'left';
      case 'ArrowRight':
      case 'KeyD':
        return 'right';
      case 'ArrowUp':
      case 'KeyW':
        return 'up';
      case 'ArrowDown':
      case 'KeyS':
      case 'KeyX':
        return 'down';
      case 'Space':
      case 'KeyZ':
        return 'laser';
      default:
        return null;
    }
  }
}
