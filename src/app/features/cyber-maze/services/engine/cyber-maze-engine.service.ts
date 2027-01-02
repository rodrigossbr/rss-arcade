import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { CyberMazeDifficultiesData } from '../../data/cyber-maze-difficulties.data';
import { CyberMazeStagesData } from '../../data/cyber-maze-stages.data';
import { CyberMazeConstants } from '../../models/cyber-maze-constants.model';
import { CyberMazeDifficultyConfig } from '../../models/difficulty-config.model';
import { CyberMazeDifficulty } from '../../models/difficulty.model';
import { CyberMazeDirection } from '../../models/direction.model';
import { CyberMazePopup } from '../../models/floating-popup.model';
import { CyberMazeStatus } from '../../models/game-status.model';
import { CyberMazeGhost } from '../../models/ghost-entity.model';
import { CyberMazeRenderSnapshot } from '../../models/render-snapshot.model';
import { CyberMazeStageDefinition } from '../../models/stage-definition.model';
import { CyberMazeSettingsStore } from '../../stores/cyber-maze-settings/cyber-maze-settings.store';
import { CyberMazeAudioService } from '../audio/cyber-maze-audio.service';

const MAX_DT_SEC = 0.05;
const MAX_SUBSTEP_SEC = 0.016;
const TURN_SNAP = 0.24;
const READY_DURATION_SEC = 1.25;
const DYING_DURATION_SEC = 0.9;
const FRUIT_ACTIVE_SEC = 10.0;
const DIR_ORDER: readonly CyberMazeDirection[] = ['up', 'left', 'down', 'right'];

@Injectable({
  providedIn: 'root',
})
export class CyberMazeEngineService implements OnDestroy {
  private readonly settingsStore = inject(CyberMazeSettingsStore);
  private readonly audio = inject(CyberMazeAudioService);

  public readonly status = signal<CyberMazeStatus>('idle');
  public readonly score = signal(0);
  public readonly highScore = computed(() => this.settingsStore.state().highScore);
  public readonly maxUnlockedStage = computed(() => this.settingsStore.state().maxUnlockedStage);
  public readonly difficulty = computed<CyberMazeDifficulty>(
    () => this.settingsStore.state().difficulty ?? 'medium',
  );
  public readonly difficultyConfig = computed<CyberMazeDifficultyConfig>(() =>
    CyberMazeDifficultiesData.getDifficulty(this.difficulty()),
  );
  public readonly stageNumber = signal(1);
  public readonly currentStage = computed<CyberMazeStageDefinition>(() =>
    CyberMazeStagesData.getStage(this.stageNumber()),
  );
  public readonly lives = signal(3);
  public readonly dotsRemaining = signal(0);
  public readonly dotsTotal = signal(0);
  public readonly frightenedRemaining = signal(0);
  public readonly lastStageBonus = signal(0);
  public readonly isMuted = this.audio.isMuted;

  private readonly eatenTiles = new Set<string>();
  private readonly ghostLastTile = new Map<string, string>();
  private readonly ghostExiting = new Set<string>();
  private readonly ghostEntering = new Set<string>();
  private readonly regeneratedGhosts = new Set<string>();

  private frameCallback: ((snapshot: CyberMazeRenderSnapshot) => void) | null = null;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;

  private elapsed = 0;
  private waveElapsed = 0;
  private readyTimer = 0;
  private dyingTimer = 0;
  private frightenedTimer = 0;
  private ghostCombo = 0;
  private chompToggle = false;

  private playerX = CyberMazeConstants.PLAYER_START_COL;
  private playerY = CyberMazeConstants.PLAYER_START_ROW;
  private playerDir: CyberMazeDirection = 'left';
  private queuedDir: CyberMazeDirection = 'left';
  private mouthPhase = 0;

  private ghosts: CyberMazeGhost[] = [];
  private popups: CyberMazePopup[] = [];
  private fruitActive = false;
  private fruitTimer = 0;
  private spawnedFruit35 = false;
  private spawnedFruit70 = false;

  public constructor() {
    this.setupStage(1, true);
  }

  public ngOnDestroy(): void {
    this.stopLoop();
  }

  public registerFrameCallback(cb: ((snapshot: CyberMazeRenderSnapshot) => void) | null): void {
    this.frameCallback = cb;
    this.emitSnapshot();
  }

  public selectPreviewStage(stageNum: number): void {
    if (stageNum >= 1 && stageNum <= this.maxUnlockedStage()) {
      const clamped = Math.floor(stageNum);
      this.stageNumber.set(clamped);
      this.setupStage(clamped, true);
      this.emitSnapshot();
    }
  }

  public setDifficulty(difficulty: CyberMazeDifficulty): void {
    this.settingsStore.updatePartialState({ difficulty });
    if (this.status() === 'idle') {
      this.setupStage(this.stageNumber(), true);
      this.emitSnapshot();
    }
  }

  public startStage(stageNum = 1): void {
    const clamped = Math.max(1, Math.min(CyberMazeStagesData.TOTAL_STAGES, Math.floor(stageNum)));
    this.stageNumber.set(clamped);
    this.score.set(0);
    this.lives.set(this.difficultyConfig().startingLives);
    this.setupStage(clamped, true);
    this.status.set('playing');
    this.startLoop();
    this.emitSnapshot();
  }

  public nextStage(): void {
    const next = this.stageNumber() + 1;
    if (next > CyberMazeStagesData.TOTAL_STAGES) {
      this.startNewRun();
      return;
    }
    this.stageNumber.set(next);
    this.setupStage(next, true);
    this.status.set('playing');
    this.startLoop();
    this.emitSnapshot();
  }

  public retryCurrentStage(): void {
    this.lives.set(this.difficultyConfig().startingLives);
    this.score.set(0);
    this.setupStage(this.stageNumber(), true);
    this.status.set('playing');
    this.startLoop();
    this.emitSnapshot();
  }

  public startNewRun(): void {
    this.startStage(1);
  }

  public togglePause(): void {
    const current = this.status();
    if (current === 'playing') {
      this.status.set('paused');
      this.stopLoop();
      this.emitSnapshot();
    } else if (current === 'paused') {
      this.status.set('playing');
      this.startLoop();
      this.emitSnapshot();
    }
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  public stopGame(): void {
    this.stopLoop();
    this.status.set('idle');
    this.emitSnapshot();
  }

  public handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    const currentStatus = this.status();

    if (key === 'm') {
      this.toggleMute();
      return;
    }

    if (key === 'enter') {
      if (currentStatus === 'idle') {
        event.preventDefault();
        this.startStage(this.stageNumber());
      } else if (currentStatus === 'stage-clear') {
        event.preventDefault();
        this.nextStage();
      } else if (currentStatus === 'game-over') {
        event.preventDefault();
        this.retryCurrentStage();
      } else if (currentStatus === 'victory') {
        event.preventDefault();
        this.startNewRun();
      }
      return;
    }

    if (key === 'p' || key === ' ') {
      if (currentStatus === 'playing' || currentStatus === 'paused') {
        event.preventDefault();
        this.togglePause();
      }
      return;
    }

    const dirMap: Record<string, CyberMazeDirection | undefined> = {
      arrowup: 'up',
      w: 'up',
      arrowdown: 'down',
      s: 'down',
      arrowleft: 'left',
      a: 'left',
      arrowright: 'right',
      d: 'right',
    };

    const mapped = dirMap[key];
    if (mapped) {
      event.preventDefault();
      this.queuedDir = mapped;
    }
  }

  public setVirtualDirection(dir: CyberMazeDirection): void {
    this.queuedDir = dir;
  }

  public getPlayerPosition(): { x: number; y: number; dir: CyberMazeDirection } {
    return { x: this.playerX, y: this.playerY, dir: this.playerDir };
  }

  public getGhostsSnapshot(): readonly CyberMazeGhost[] {
    return this.ghosts.map((ghost) => ({ ...ghost }));
  }

  public step(rawDt: number): void {
    if (this.status() !== 'playing') {
      return;
    }

    let remainingDt = Math.max(0, Math.min(MAX_DT_SEC, rawDt));
    while (remainingDt > 0) {
      const subDt = Math.min(MAX_SUBSTEP_SEC, remainingDt);
      this.stepSingle(subDt);
      remainingDt -= subDt;
      if (this.status() !== 'playing') {
        break;
      }
    }

    this.emitSnapshot();
  }

  private stepSingle(dt: number): void {
    this.elapsed += dt;
    this.updatePopups(dt);

    if (this.dyingTimer > 0) {
      this.dyingTimer = Math.max(0, this.dyingTimer - dt);
      if (this.dyingTimer === 0) {
        this.finishDeath();
      }
      return;
    }

    if (this.readyTimer > 0) {
      this.readyTimer = Math.max(0, this.readyTimer - dt);
      return;
    }

    this.updateTimers(dt);
    this.updatePlayer(dt);
    this.checkPickups();
    this.updateGhosts(dt);
    this.checkGhostCollisions();
  }

  private setupStage(stageNum: number, resetDots: boolean): void {
    const stage = CyberMazeStagesData.getStage(stageNum);
    if (resetDots) {
      this.eatenTiles.clear();
      let total = 0;
      for (let row = 0; row < stage.grid.length; row++) {
        for (let col = 0; col < stage.grid[row].length; col++) {
          const ch = stage.grid[row][col];
          if (ch === '.' || ch === 'o') {
            total++;
          }
        }
      }
      this.dotsTotal.set(total);
      this.dotsRemaining.set(total);
      this.fruitActive = false;
      this.fruitTimer = 0;
      this.spawnedFruit35 = false;
      this.spawnedFruit70 = false;
      this.popups = [];
      this.lastStageBonus.set(0);
    }

    this.resetPositions();
    this.readyTimer = READY_DURATION_SEC;
    this.dyingTimer = 0;
    this.frightenedTimer = 0;
    this.frightenedRemaining.set(0);
    this.ghostCombo = 0;
    this.waveElapsed = 0;
  }

  private resetPositions(): void {
    const stage = this.currentStage();
    const spawn = CyberMazeStagesData.findTile(stage.grid, 'P');
    this.playerX = spawn.col;
    this.playerY = spawn.row;
    this.playerDir = 'left';
    this.queuedDir = 'left';
    this.mouthPhase = 0;

    const releaseScale = this.difficultyConfig().releaseScale;
    const delays = stage.releaseDelays;
    this.ghostLastTile.clear();
    this.ghostExiting.clear();
    this.ghostEntering.clear();
    this.regeneratedGhosts.clear();

    this.ghosts = [
      {
        id: 'blinky',
        personality: 'blinky',
        color: '#ff4d6d',
        x: CyberMazeConstants.GATE_COL,
        y: CyberMazeConstants.HOUSE_EXIT_ROW,
        dir: 'left',
        mode: 'scatter',
        releaseTimer: 0,
        scatterTarget: { col: CyberMazeConstants.COLS - 2, row: 1 },
        homeTile: { col: 9, row: 9 },
      },
      {
        id: 'pinky',
        personality: 'pinky',
        color: '#f472b6',
        x: 9,
        y: 9,
        dir: 'up',
        mode: 'house',
        releaseTimer: delays[1] * releaseScale,
        scatterTarget: { col: 1, row: 1 },
        homeTile: { col: 9, row: 9 },
      },
      {
        id: 'inky',
        personality: 'inky',
        color: '#22d3ee',
        x: 8,
        y: 9,
        dir: 'down',
        mode: 'house',
        releaseTimer: delays[2] * releaseScale,
        scatterTarget: { col: CyberMazeConstants.COLS - 2, row: CyberMazeConstants.ROWS - 2 },
        homeTile: { col: 8, row: 9 },
      },
      {
        id: 'clyde',
        personality: 'clyde',
        color: '#fb923c',
        x: 10,
        y: 9,
        dir: 'up',
        mode: 'house',
        releaseTimer: delays[3] * releaseScale,
        scatterTarget: { col: 1, row: CyberMazeConstants.ROWS - 2 },
        homeTile: { col: 10, row: 9 },
      },
    ];
  }

  private updateTimers(dt: number): void {
    if (this.frightenedTimer > 0) {
      this.frightenedTimer = Math.max(0, this.frightenedTimer - dt);
      this.frightenedRemaining.set(this.frightenedTimer);
      if (this.frightenedTimer === 0) {
        this.ghostCombo = 0;
        const targetMode = this.getGlobalWaveMode();
        for (const ghost of this.ghosts) {
          if (ghost.mode === 'frightened') {
            ghost.mode = targetMode;
          }
        }
      }
    } else {
      const prevMode = this.getGlobalWaveMode();
      this.waveElapsed += dt;
      const nextMode = this.getGlobalWaveMode();
      if (prevMode !== nextMode) {
        for (const ghost of this.ghosts) {
          if (ghost.mode === 'scatter' || ghost.mode === 'chase') {
            ghost.mode = nextMode;
            ghost.dir = CyberMazeEngineService.oppositeDir(ghost.dir);
            this.ghostLastTile.delete(ghost.id);
          }
        }
      }
    }

    if (this.fruitActive) {
      this.fruitTimer = Math.max(0, this.fruitTimer - dt);
      if (this.fruitTimer === 0) {
        this.fruitActive = false;
      }
    }
  }

  private getGlobalWaveMode(): 'scatter' | 'chase' {
    const t = this.waveElapsed;
    if (t < 6 || (t >= 26 && t < 31)) {
      return 'scatter';
    }
    return 'chase';
  }

  private updatePlayer(dt: number): void {
    const stage = this.currentStage();
    const speed = stage.playerSpeed * this.difficultyConfig().playerSpeedMult;
    const grid = stage.grid;

    if (this.queuedDir === CyberMazeEngineService.oppositeDir(this.playerDir)) {
      this.playerDir = this.queuedDir;
    } else if (this.queuedDir !== this.playerDir) {
      const cx = Math.round(this.playerX);
      const cy = Math.round(this.playerY);
      const distToCenter = Math.hypot(this.playerX - cx, this.playerY - cy);
      const qVec = CyberMazeEngineService.dirVector(this.queuedDir);
      if (
        distToCenter <= TURN_SNAP &&
        CyberMazeEngineService.isPlayerWalkable(grid, cx + qVec.dx, cy + qVec.dy)
      ) {
        this.playerX = cx;
        this.playerY = cy;
        this.playerDir = this.queuedDir;
      }
    }

    const vec = CyberMazeEngineService.dirVector(this.playerDir);
    let nextX = this.playerX + vec.dx * speed * dt;
    let nextY = this.playerY + vec.dy * speed * dt;

    const currentCol = Math.round(this.playerX);
    const currentRow = Math.round(this.playerY);

    if (vec.dx !== 0) {
      nextY = currentRow;
      const aheadCol = currentCol + vec.dx;
      const canAdvance = CyberMazeEngineService.isPlayerWalkable(grid, aheadCol, currentRow);
      if (!canAdvance) {
        nextX = vec.dx > 0 ? Math.min(nextX, currentCol) : Math.max(nextX, currentCol);
      }
    } else {
      nextX = currentCol;
      const aheadRow = currentRow + vec.dy;
      const canAdvance = CyberMazeEngineService.isPlayerWalkable(grid, currentCol, aheadRow);
      if (!canAdvance) {
        nextY = vec.dy > 0 ? Math.min(nextY, currentRow) : Math.max(nextY, currentRow);
      }
    }

    const moved = Math.hypot(nextX - this.playerX, nextY - this.playerY) > 0.0005;
    if (moved) {
      this.mouthPhase = (this.mouthPhase + dt * 11) % (Math.PI * 2);
    }

    if (nextX < -0.5) {
      nextX = CyberMazeConstants.COLS - 0.5;
    } else if (nextX > CyberMazeConstants.COLS - 0.5) {
      nextX = -0.5;
    }

    this.playerX = nextX;
    this.playerY = nextY;
  }

  private checkPickups(): void {
    const col = Math.round(this.playerX);
    const row = Math.round(this.playerY);
    if (col < 0 || col >= CyberMazeConstants.COLS || row < 0 || row >= CyberMazeConstants.ROWS) {
      return;
    }

    const stage = this.currentStage();
    const cell = stage.grid[row][col];
    const key = CyberMazeStagesData.tileKey(col, row);

    if ((cell === '.' || cell === 'o') && !this.eatenTiles.has(key)) {
      this.eatenTiles.add(key);
      const remaining = Math.max(0, this.dotsRemaining() - 1);
      this.dotsRemaining.set(remaining);

      if (cell === 'o') {
        this.addScore(CyberMazeConstants.POWER_POINTS);
        this.triggerPowerMode();
        this.audio.play('powerPellet');
      } else {
        this.addScore(CyberMazeConstants.DOT_POINTS);
        this.chompToggle = !this.chompToggle;
        this.audio.play(this.chompToggle ? 'chompA' : 'chompB');
      }

      const eatenRatio = 1 - remaining / Math.max(1, this.dotsTotal());
      if (!this.spawnedFruit35 && eatenRatio >= 0.35) {
        this.spawnedFruit35 = true;
        this.fruitActive = true;
        this.fruitTimer = FRUIT_ACTIVE_SEC;
      } else if (!this.spawnedFruit70 && eatenRatio >= 0.7) {
        this.spawnedFruit70 = true;
        this.fruitActive = true;
        this.fruitTimer = FRUIT_ACTIVE_SEC;
      }

      if (remaining === 0) {
        this.handleStageClear();
        return;
      }
    }

    if (this.fruitActive) {
      const distFruit = Math.hypot(
        this.playerX - CyberMazeConstants.FRUIT_COL,
        this.playerY - CyberMazeConstants.FRUIT_ROW,
      );
      if (distFruit < 0.65) {
        this.fruitActive = false;
        this.fruitTimer = 0;
        this.addScore(stage.fruitPoints);
        this.spawnPopup(
          `+${stage.fruitPoints}`,
          CyberMazeConstants.FRUIT_COL,
          CyberMazeConstants.FRUIT_ROW,
          stage.theme.fruitColor,
        );
        this.audio.play('fruit');
      }
    }
  }

  private triggerPowerMode(): void {
    const duration = Math.min(
      this.currentStage().frightenedDuration,
      this.difficultyConfig().frightenedDurationSec,
    );
    this.frightenedTimer = duration;
    this.frightenedRemaining.set(duration);
    this.ghostCombo = 0;
    this.regeneratedGhosts.clear();

    for (const ghost of this.ghosts) {
      if (ghost.mode === 'scatter' || ghost.mode === 'chase' || ghost.mode === 'frightened') {
        ghost.mode = 'frightened';
        ghost.dir = CyberMazeEngineService.oppositeDir(ghost.dir);
        this.ghostLastTile.delete(ghost.id);
      }
    }
  }

  private updateGhosts(dt: number): void {
    const stage = this.currentStage();
    const baseSpeed = stage.ghostSpeed * this.difficultyConfig().ghostSpeedMult;

    for (const ghost of this.ghosts) {
      if (ghost.mode === 'house') {
        this.updateGhostInHouse(ghost, baseSpeed, dt);
        continue;
      }

      if (this.ghostEntering.has(ghost.id)) {
        this.updateGhostEnteringHouse(ghost, baseSpeed * 1.6, dt);
        continue;
      }

      const speed =
        ghost.mode === 'eaten'
          ? baseSpeed * 1.85
          : ghost.mode === 'frightened'
            ? baseSpeed * 0.6
            : baseSpeed;

      this.moveGhostInMaze(ghost, speed, dt);
    }
  }

  private updateGhostInHouse(ghost: CyberMazeGhost, baseSpeed: number, dt: number): void {
    if (ghost.releaseTimer > 0) {
      ghost.releaseTimer = Math.max(0, ghost.releaseTimer - dt);
      ghost.y = CyberMazeConstants.HOUSE_CENTER_ROW + Math.sin(this.elapsed * 5 + ghost.x) * 0.16;
      return;
    }

    this.ghostExiting.add(ghost.id);
    const step = baseSpeed * 0.8 * dt;
    const dxToGate = CyberMazeConstants.GATE_COL - ghost.x;
    if (Math.abs(dxToGate) > 0.06) {
      ghost.x += Math.sign(dxToGate) * Math.min(step, Math.abs(dxToGate));
      ghost.dir = dxToGate > 0 ? 'right' : 'left';
      return;
    }

    ghost.x = CyberMazeConstants.GATE_COL;
    const dyToExit = CyberMazeConstants.HOUSE_EXIT_ROW - ghost.y;
    if (Math.abs(dyToExit) > 0.06) {
      ghost.y += Math.sign(dyToExit) * Math.min(step, Math.abs(dyToExit));
      ghost.dir = 'up';
      return;
    }

    ghost.y = CyberMazeConstants.HOUSE_EXIT_ROW;
    this.ghostExiting.delete(ghost.id);
    ghost.mode =
      this.frightenedTimer > 0 && !this.regeneratedGhosts.has(ghost.id)
        ? 'frightened'
        : this.getGlobalWaveMode();
    ghost.dir = ghost.personality === 'inky' || ghost.personality === 'clyde' ? 'right' : 'left';
    this.ghostLastTile.delete(ghost.id);
  }

  private updateGhostEnteringHouse(ghost: CyberMazeGhost, speed: number, dt: number): void {
    const step = speed * dt;
    const dy = CyberMazeConstants.HOUSE_CENTER_ROW - ghost.y;
    if (Math.abs(dy) > 0.06) {
      ghost.x = CyberMazeConstants.GATE_COL;
      ghost.y += Math.sign(dy) * Math.min(step, Math.abs(dy));
      ghost.dir = 'down';
      return;
    }

    ghost.y = CyberMazeConstants.HOUSE_CENTER_ROW;
    this.ghostEntering.delete(ghost.id);
    this.regeneratedGhosts.add(ghost.id);
    ghost.mode = 'house';
    ghost.releaseTimer = 0.65;
    ghost.dir = 'up';
    this.ghostLastTile.delete(ghost.id);
  }

  private moveGhostInMaze(ghost: CyberMazeGhost, speed: number, dt: number): void {
    const grid = this.currentStage().grid;
    const cx = Math.round(ghost.x);
    const cy = Math.round(ghost.y);

    if (
      ghost.mode === 'eaten' &&
      Math.hypot(
        ghost.x - CyberMazeConstants.GATE_COL,
        ghost.y - CyberMazeConstants.HOUSE_EXIT_ROW,
      ) < 0.28
    ) {
      ghost.x = CyberMazeConstants.GATE_COL;
      ghost.y = CyberMazeConstants.HOUSE_EXIT_ROW;
      this.ghostEntering.add(ghost.id);
      return;
    }

    const tileId = CyberMazeStagesData.tileKey(cx, cy);
    const distCenter = Math.hypot(ghost.x - cx, ghost.y - cy);
    if (distCenter <= 0.16 && this.ghostLastTile.get(ghost.id) !== tileId) {
      ghost.x = cx;
      ghost.y = cy;
      this.ghostLastTile.set(ghost.id, tileId);
      ghost.dir = this.chooseGhostDirection(ghost, cx, cy, grid);
    }

    const vec = CyberMazeEngineService.dirVector(ghost.dir);
    let nextX = ghost.x + vec.dx * speed * dt;
    let nextY = ghost.y + vec.dy * speed * dt;

    if (vec.dx !== 0) {
      nextY = cy;
      if (!CyberMazeEngineService.isGhostWalkable(grid, cx + vec.dx, cy)) {
        nextX = vec.dx > 0 ? Math.min(nextX, cx) : Math.max(nextX, cx);
        this.ghostLastTile.delete(ghost.id);
      }
    } else {
      nextX = cx;
      if (!CyberMazeEngineService.isGhostWalkable(grid, cx, cy + vec.dy)) {
        nextY = vec.dy > 0 ? Math.min(nextY, cy) : Math.max(nextY, cy);
        this.ghostLastTile.delete(ghost.id);
      }
    }

    if (nextX < -0.5) {
      nextX = CyberMazeConstants.COLS - 0.5;
      this.ghostLastTile.delete(ghost.id);
    } else if (nextX > CyberMazeConstants.COLS - 0.5) {
      nextX = -0.5;
      this.ghostLastTile.delete(ghost.id);
    }

    ghost.x = nextX;
    ghost.y = nextY;
  }

  private chooseGhostDirection(
    ghost: CyberMazeGhost,
    col: number,
    row: number,
    grid: readonly string[],
  ): CyberMazeDirection {
    const opp = CyberMazeEngineService.oppositeDir(ghost.dir);
    const valid = DIR_ORDER.filter((dir) => {
      if (dir === opp) {
        return false;
      }
      const vec = CyberMazeEngineService.dirVector(dir);
      return CyberMazeEngineService.isGhostWalkable(grid, col + vec.dx, row + vec.dy);
    });

    if (valid.length === 0) {
      return opp;
    }

    if (ghost.mode === 'frightened') {
      return valid[Math.floor(Math.random() * valid.length)];
    }

    const target = this.getGhostTarget(ghost);
    let bestDir = valid[0];
    let bestDist = Number.POSITIVE_INFINITY;
    for (const dir of valid) {
      const vec = CyberMazeEngineService.dirVector(dir);
      const dx = col + vec.dx - target.col;
      const dy = row + vec.dy - target.row;
      const distSq = dx * dx + dy * dy;
      if (distSq < bestDist) {
        bestDist = distSq;
        bestDir = dir;
      }
    }

    return bestDir;
  }

  private getGhostTarget(ghost: CyberMazeGhost): { col: number; row: number } {
    if (ghost.mode === 'eaten') {
      return { col: CyberMazeConstants.GATE_COL, row: CyberMazeConstants.HOUSE_EXIT_ROW };
    }
    if (ghost.mode === 'scatter') {
      return ghost.scatterTarget;
    }

    const px = Math.round(this.playerX);
    const py = Math.round(this.playerY);
    const pVec = CyberMazeEngineService.dirVector(this.playerDir);

    switch (ghost.personality) {
      case 'blinky':
        return { col: px, row: py };
      case 'pinky':
        return { col: px + pVec.dx * 4, row: py + pVec.dy * 4 };
      case 'inky': {
        const blinky = this.ghosts[0];
        const pivotX = px + pVec.dx * 2;
        const pivotY = py + pVec.dy * 2;
        return {
          col: pivotX + (pivotX - Math.round(blinky.x)),
          row: pivotY + (pivotY - Math.round(blinky.y)),
        };
      }
      case 'clyde': {
        const dist = Math.hypot(ghost.x - this.playerX, ghost.y - this.playerY);
        return dist > 6 ? { col: px, row: py } : ghost.scatterTarget;
      }
    }
  }

  private checkGhostCollisions(): void {
    for (const ghost of this.ghosts) {
      if (ghost.mode === 'house' || ghost.mode === 'eaten') {
        continue;
      }
      const dist = Math.hypot(ghost.x - this.playerX, ghost.y - this.playerY);
      if (dist >= 0.62) {
        continue;
      }

      if (ghost.mode === 'frightened') {
        ghost.mode = 'eaten';
        this.ghostLastTile.delete(ghost.id);
        const points = CyberMazeConstants.GHOST_BASE_POINTS * 2 ** this.ghostCombo;
        this.ghostCombo = Math.min(this.ghostCombo + 1, 3);
        this.addScore(points);
        this.spawnPopup(`+${points}`, ghost.x, ghost.y, '#67e8f9');
        this.audio.play('eatGhost');
      } else {
        this.dyingTimer = DYING_DURATION_SEC;
        this.audio.play('loseLife');
        return;
      }
    }
  }

  private finishDeath(): void {
    const remaining = this.lives() - 1;
    this.lives.set(Math.max(0, remaining));
    if (remaining <= 0) {
      this.stopLoop();
      this.status.set('game-over');
      this.audio.play('gameOver');
      return;
    }

    this.resetPositions();
    this.readyTimer = READY_DURATION_SEC;
    this.frightenedTimer = 0;
    this.frightenedRemaining.set(0);
    this.waveElapsed = 0;
  }

  private handleStageClear(): void {
    this.stopLoop();
    const bonus = this.stageNumber() * 250 + this.lives() * 150;
    this.lastStageBonus.set(bonus);
    this.addScore(bonus);

    if (this.stageNumber() >= CyberMazeStagesData.TOTAL_STAGES) {
      this.status.set('victory');
      this.audio.play('victory');
    } else {
      const nextUnlock = Math.max(this.maxUnlockedStage(), this.stageNumber() + 1);
      this.settingsStore.updatePartialState({
        maxUnlockedStage: Math.min(CyberMazeStagesData.TOTAL_STAGES, nextUnlock),
      });
      this.status.set('stage-clear');
      this.audio.play('stageClear');
    }
  }

  private addScore(points: number): void {
    const next = this.score() + points;
    this.score.set(next);
    if (next > this.highScore()) {
      this.settingsStore.updatePartialState({ highScore: next });
    }
  }

  private spawnPopup(text: string, x: number, y: number, color: string): void {
    this.popups.push({ text, x, y, color, life: 0.9, maxLife: 0.9 });
  }

  private updatePopups(dt: number): void {
    this.popups = this.popups.filter((popup) => {
      popup.life -= dt;
      popup.y -= dt * 0.9;
      return popup.life > 0;
    });
  }

  private startLoop(): void {
    this.stopLoop();
    this.lastTimestamp = null;
    const tick = (timestamp: number): void => {
      if (this.status() !== 'playing') {
        return;
      }
      const prev = this.lastTimestamp ?? timestamp;
      this.lastTimestamp = timestamp;
      const dt = (timestamp - prev) / 1000;
      this.step(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lastTimestamp = null;
  }

  private emitSnapshot(): void {
    if (!this.frameCallback) {
      return;
    }

    const stage = this.currentStage();
    this.frameCallback({
      stage,
      status: this.status(),
      eatenTiles: this.eatenTiles,
      player: {
        x: this.playerX,
        y: this.playerY,
        dir: this.playerDir,
        mouthPhase: this.mouthPhase,
        dyingProgress: this.dyingTimer > 0 ? 1 - this.dyingTimer / DYING_DURATION_SEC : 0,
      },
      ghosts: this.ghosts,
      fruit: {
        active: this.fruitActive,
        col: CyberMazeConstants.FRUIT_COL,
        row: CyberMazeConstants.FRUIT_ROW,
        points: stage.fruitPoints,
        color: stage.theme.fruitColor,
        pulse: Math.sin(this.elapsed * 6),
      },
      frightenedRemaining: this.frightenedTimer,
      readyTimer: this.readyTimer,
      popups: this.popups,
      elapsed: this.elapsed,
    });
  }

  private static dirVector(dir: CyberMazeDirection): { dx: number; dy: number } {
    switch (dir) {
      case 'up':
        return { dx: 0, dy: -1 };
      case 'down':
        return { dx: 0, dy: 1 };
      case 'left':
        return { dx: -1, dy: 0 };
      case 'right':
        return { dx: 1, dy: 0 };
    }
  }

  private static oppositeDir(dir: CyberMazeDirection): CyberMazeDirection {
    switch (dir) {
      case 'up':
        return 'down';
      case 'down':
        return 'up';
      case 'left':
        return 'right';
      case 'right':
        return 'left';
    }
  }

  private static isPlayerWalkable(grid: readonly string[], col: number, row: number): boolean {
    if (row === CyberMazeConstants.TUNNEL_ROW && (col < 0 || col >= CyberMazeConstants.COLS)) {
      return true;
    }
    if (row < 0 || row >= CyberMazeConstants.ROWS || col < 0 || col >= CyberMazeConstants.COLS) {
      return false;
    }
    const ch = grid[row][col];
    return ch !== '#' && ch !== '-' && ch !== 'G';
  }

  private static isGhostWalkable(grid: readonly string[], col: number, row: number): boolean {
    return CyberMazeEngineService.isPlayerWalkable(grid, col, row);
  }
}
