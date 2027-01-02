import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { JunglePitDifficultiesData } from '../../data/jungle-pit-difficulties.data';
import { JunglePitStageCatalog } from '../../data/jungle-pit-stages';
import { JunglePitDifficultyConfig } from '../../models/difficulty-config.model';
import { JunglePitDifficulty } from '../../models/difficulty.model';
import {
  ActiveEnemyState,
  ActiveLogState,
  CrocodileConfig,
  FloatingPopup,
  JunglePitBiome,
  JunglePitConstants,
  JunglePitInputKey,
  JunglePitRenderSnapshot,
  JunglePitScreenDef,
  JunglePitStageDef,
  JunglePitStatus,
  PitHazard,
  PlayerState,
  VineConfig,
} from '../../models/jungle-pit.model';
import { JunglePitSettingsStore } from '../../stores/jungle-pit-settings/jungle-pit-settings.store';
import { JunglePitAudioService } from '../audio/jungle-pit-audio.service';

@Injectable({
  providedIn: 'root',
})
export class JunglePitEngineService {
  private readonly store = inject(JunglePitSettingsStore);
  private readonly audio = inject(JunglePitAudioService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public readonly status = signal<JunglePitStatus>('idle');
  public readonly stageNumber = signal<number>(1);
  public readonly screenIndex = signal<number>(0);
  public readonly totalScreens = signal<number>(4);
  public readonly score = signal<number>(0);
  public readonly lives = signal<number>(JunglePitConstants.STARTING_LIVES);
  public readonly timeRemaining = signal<number>(75);
  public readonly relicsCollected = signal<number>(0);
  public readonly totalStageRelics = signal<number>(3);
  public readonly lastTimeBonus = signal<number>(0);
  public readonly biome = signal<JunglePitBiome>('day');

  public readonly highScore = computed<number>(() => this.store.state().highScore);
  public readonly maxUnlockedStage = computed<number>(() => this.store.state().maxUnlockedStage);
  public readonly difficulty = computed<JunglePitDifficulty>(
    () => this.store.state().difficulty ?? 'medium',
  );
  public readonly difficultyConfig = computed<JunglePitDifficultyConfig>(() =>
    JunglePitDifficultiesData.getDifficulty(this.difficulty()),
  );
  public readonly isMuted = this.audio.isMuted;

  private readonly keys: Record<JunglePitInputKey, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
  };

  private currentStage: JunglePitStageDef = JunglePitStageCatalog.getStage(1);
  private currentScreen: JunglePitScreenDef = this.currentStage.screens[0];
  private player: PlayerState = JunglePitEngineService.createInitialPlayer();
  private activeLogs: ActiveLogState[] = [];
  private activeEnemies: ActiveEnemyState[] = [];
  private readonly collectedRelics = new Set<string>();
  private popups: FloatingPopup[] = [];
  private elapsedTime = 0;
  private screenFlash = 0;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private frameCallback: ((snapshot: JunglePitRenderSnapshot) => void) | null = null;

  public registerFrameCallback(cb: ((snapshot: JunglePitRenderSnapshot) => void) | null): void {
    this.frameCallback = cb;
    if (cb) {
      cb(this.getRenderSnapshot());
    }
  }

  public setDifficulty(difficulty: JunglePitDifficulty): void {
    this.store.updatePartialState({ difficulty });
    if (this.status() === 'idle') {
      const cfg = JunglePitDifficultiesData.getDifficulty(difficulty);
      this.lives.set(cfg.lives);
      this.timeRemaining.set(Math.round(this.currentStage.timeLimit * cfg.timeMultiplier));
    }
  }

  public startNewExpedition(startStage = 1): void {
    this.score.set(0);
    this.lives.set(this.difficultyConfig().lives);
    this.loadStage(startStage, true);
  }

  public startStage(stageNum: number): void {
    if (this.lives() <= 0 || this.status() === 'game-over' || this.status() === 'victory') {
      this.score.set(0);
      this.lives.set(this.difficultyConfig().lives);
    }
    this.loadStage(stageNum, true);
  }

  public nextStage(): void {
    const next = this.stageNumber() + 1;
    if (next > JunglePitConstants.TOTAL_STAGES) {
      this.status.set('victory');
      this.emitFrame();
      return;
    }
    this.loadStage(next, true);
  }

  public retryCurrentStage(): void {
    if (this.lives() <= 0) {
      this.score.set(0);
      this.lives.set(this.difficultyConfig().lives);
    }
    this.loadStage(this.stageNumber(), true);
  }

  public togglePause(): void {
    if (this.status() === 'playing') {
      this.status.set('paused');
      this.stopLoop();
      this.emitFrame();
    } else if (this.status() === 'paused') {
      this.status.set('playing');
      this.startLoop();
    }
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  public stopGame(): void {
    this.stopLoop();
    this.clearInputs();
  }

  public setVirtualInput(key: JunglePitInputKey, pressed: boolean): void {
    const wasJump = this.keys.jump;
    this.keys[key] = pressed;
    if (key === 'jump' && pressed && !wasJump) {
      this.triggerJumpInput();
    }
  }

  public handleKeyDown(event: KeyboardEvent): void {
    const code = event.code;

    if (
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'Space'
    ) {
      event.preventDefault();
    }

    if (code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (this.status() === 'playing' || this.status() === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'KeyR' && (this.status() === 'playing' || this.status() === 'paused')) {
      this.retryCurrentStage();
      return;
    }

    if (code === 'Enter') {
      if (this.status() === 'idle') {
        this.startStage(this.stageNumber());
      } else if (this.status() === 'stage-clear') {
        this.nextStage();
      } else if (this.status() === 'game-over') {
        this.retryCurrentStage();
      } else if (this.status() === 'victory') {
        this.startNewExpedition(1);
      }
      return;
    }

    if (code === 'ArrowLeft' || code === 'KeyA') {
      this.keys.left = true;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      this.keys.right = true;
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      this.keys.up = true;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.keys.down = true;
    } else if (code === 'Space') {
      if (!this.keys.jump) {
        this.triggerJumpInput();
      }
      this.keys.jump = true;
    }
  }

  public handleKeyUp(event: KeyboardEvent): void {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      this.keys.left = false;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      this.keys.right = false;
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      this.keys.up = false;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      this.keys.down = false;
    } else if (code === 'Space') {
      this.keys.jump = false;
    }
  }

  public selectPreviewStage(stageNum: number): void {
    if (stageNum < 1 || stageNum > this.maxUnlockedStage()) {
      return;
    }
    this.loadStage(stageNum, false);
  }

  public getRenderSnapshot(): JunglePitRenderSnapshot {
    return {
      status: this.status(),
      stageNumber: this.stageNumber(),
      screenIndex: this.screenIndex(),
      biome: this.biome(),
      elapsedTime: this.elapsedTime,
      screen: this.currentScreen,
      player: { ...this.player },
      logs: this.activeLogs,
      enemies: this.activeEnemies,
      collectedRelics: this.collectedRelics,
      popups: this.popups,
      screenFlash: this.screenFlash,
    };
  }

  /**
   * Advances simulation by `rawDt` seconds. Exposed as public for deterministic unit testing.
   */
  public step(rawDt: number): void {
    if (this.status() !== 'playing') {
      return;
    }

    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    this.elapsedTime += dt;
    this.screenFlash = Math.max(0, this.screenFlash - dt * 2.5);

    const nextTime = Math.max(0, this.timeRemaining() - dt);
    this.timeRemaining.set(nextTime);
    if (nextTime <= 0) {
      this.handlePlayerHit();
      if (this.status() === 'playing') {
        const scaledTime = Math.round(
          this.currentStage.timeLimit * this.difficultyConfig().timeMultiplier,
        );
        this.timeRemaining.set(Math.max(25, Math.floor(scaledTime * 0.5)));
      }
      this.emitFrame();
      return;
    }

    this.updateTimers(dt);
    this.updateLogs(dt);
    this.updateEnemies(dt);
    this.updatePlayer(dt);
    this.updatePopups(dt);
    this.checkRelics();
    this.checkHazards();
    this.checkGoal();
    this.emitFrame();
  }

  public static getVineTip(
    vine: VineConfig,
    elapsedTime: number,
  ): { x: number; y: number; vx: number } {
    const angle = vine.maxAngle * Math.sin(elapsedTime * vine.speed + vine.phase);
    const angularVel = vine.maxAngle * vine.speed * Math.cos(elapsedTime * vine.speed + vine.phase);
    const x = vine.anchorX + Math.sin(angle) * vine.length;
    const y = 26 + Math.cos(angle) * vine.length;
    const vx = Math.cos(angle) * vine.length * angularVel;
    return { x, y, vx };
  }

  public static isCrocMouthOpen(croc: CrocodileConfig, elapsedTime: number): boolean {
    return Math.sin(elapsedTime * croc.cycleSpeed + croc.phase) > 0.35;
  }

  public static getEffectivePitBounds(
    pit: PitHazard,
    elapsedTime: number,
  ): { left: number; right: number; openRatio: number } {
    if (!pit.pulsing) {
      return { left: pit.x, right: pit.x + pit.width, openRatio: 1 };
    }
    const speed = pit.pulseSpeed ?? 1.8;
    const phase = pit.pulsePhase ?? 0;
    const openRatio = Math.max(0, (Math.sin(elapsedTime * speed + phase) + 1) * 0.5);
    const halfWidth = pit.width * openRatio * 0.5;
    const center = pit.x + pit.width * 0.5;
    return { left: center - halfWidth, right: center + halfWidth, openRatio };
  }

  private loadStage(stageNum: number, startPlaying: boolean): void {
    this.stopLoop();
    this.clearInputs();
    this.currentStage = JunglePitStageCatalog.getStage(stageNum);
    this.stageNumber.set(this.currentStage.stageNumber);
    this.biome.set(this.currentStage.biome);
    this.totalScreens.set(this.currentStage.screens.length);
    this.timeRemaining.set(
      Math.round(this.currentStage.timeLimit * this.difficultyConfig().timeMultiplier),
    );
    this.totalStageRelics.set(JunglePitStageCatalog.countStageRelics(this.currentStage));
    this.collectedRelics.clear();
    this.relicsCollected.set(0);
    this.lastTimeBonus.set(0);
    this.popups = [];
    this.elapsedTime = 0;
    this.screenFlash = 0;
    this.loadScreen(0, 64, 'surface');

    if (startPlaying) {
      this.status.set('playing');
      this.startLoop();
    } else {
      this.status.set('idle');
      this.emitFrame();
    }
  }

  private loadScreen(index: number, spawnX: number, layer: 'surface' | 'underground'): void {
    this.screenIndex.set(index);
    this.currentScreen = this.currentStage.screens[index];
    const groundY =
      layer === 'surface' ? JunglePitConstants.SURFACE_Y : JunglePitConstants.UNDERGROUND_Y;

    this.player = {
      ...JunglePitEngineService.createInitialPlayer(),
      x: spawnX,
      y: groundY - JunglePitConstants.PLAYER_H,
      layer,
      grounded: true,
      invulnTimer: Math.max(0, this.player.invulnTimer),
    };

    this.activeLogs = this.currentScreen.logs.map((log) => ({
      id: log.id,
      x: log.startX,
      speed: log.speed,
      radius: log.radius,
      rotation: 0,
      scored: false,
    }));

    this.activeEnemies = this.currentScreen.enemies.map((enemy) => {
      const baseY =
        enemy.kind === 'bat'
          ? JunglePitConstants.UNDERGROUND_Y + (enemy.yOffset ?? -52)
          : JunglePitConstants.UNDERGROUND_Y - 18;
      return {
        id: enemy.id,
        kind: enemy.kind,
        x: enemy.startX,
        y: baseY,
        dir: -1,
        minX: enemy.minX,
        maxX: enemy.maxX,
        speed: enemy.speed,
        baseY,
      };
    });
  }

  private triggerJumpInput(): void {
    if (this.status() !== 'playing') {
      return;
    }
    this.player.jumpBufferTimer = JunglePitConstants.JUMP_BUFFER;
  }

  private updateTimers(dt: number): void {
    const p = this.player;
    p.vineCooldown = Math.max(0, p.vineCooldown - dt);
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  }

  private updateLogs(dt: number): void {
    const pCenterX = this.player.x + JunglePitConstants.PLAYER_W * 0.5;
    const speedMult = this.difficultyConfig().hazardSpeedMultiplier;
    for (const log of this.activeLogs) {
      const scaledSpeed = log.speed * speedMult;
      log.x -= scaledSpeed * dt;
      log.rotation -= (scaledSpeed * dt) / log.radius;

      // Award jump-over bonus when player is above a passing log
      if (
        !log.scored &&
        this.player.layer === 'surface' &&
        !this.player.grounded &&
        Math.abs(pCenterX - log.x) < 16 &&
        this.player.y + JunglePitConstants.PLAYER_H <
          JunglePitConstants.SURFACE_Y - log.radius * 1.4
      ) {
        log.scored = true;
        this.addScore(100);
        this.audio.play('logBonus');
        this.addPopup(log.x, JunglePitConstants.SURFACE_Y - 56, '+100', '#38bdf8');
      }

      if (log.x < -30) {
        log.x = JunglePitConstants.WIDTH + 30;
        log.scored = false;
      }
    }
  }

  private updateEnemies(dt: number): void {
    const speedMult = this.difficultyConfig().hazardSpeedMultiplier;
    for (const enemy of this.activeEnemies) {
      enemy.x += enemy.dir * enemy.speed * speedMult * dt;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.dir = 1;
      } else if (enemy.x >= enemy.maxX) {
        enemy.x = enemy.maxX;
        enemy.dir = -1;
      }

      if (enemy.kind === 'bat') {
        enemy.y = enemy.baseY + Math.sin(this.elapsedTime * 5.2 + enemy.x * 0.04) * 14;
      }
    }
  }

  private updatePlayer(dt: number): void {
    const p = this.player;

    // 1. Swinging on vine
    if (p.onVineIndex !== null) {
      const vine = this.currentScreen.vines[p.onVineIndex];
      const tip = JunglePitEngineService.getVineTip(vine, this.elapsedTime);
      p.x = tip.x - JunglePitConstants.PLAYER_W * 0.5;
      p.y = tip.y - 6;
      p.vx = tip.vx;
      p.vy = 0;
      p.grounded = false;

      if (p.jumpBufferTimer > 0) {
        p.onVineIndex = null;
        p.vineCooldown = 0.38;
        p.jumpBufferTimer = 0;
        const launchBoost = this.keys.right ? 195 : this.keys.left ? -195 : tip.vx * 0.55;
        p.vx = Math.max(-290, Math.min(290, launchBoost + tip.vx * 0.45));
        p.vy = JunglePitConstants.VINE_RELEASE_VY;
        this.audio.play('jump');
      }
      return;
    }

    // 2. Ladder check
    const activeLadder = this.findOverlappingLadder();
    if (activeLadder && (this.keys.down || this.keys.up) && !p.climbing) {
      const wantsDown = this.keys.down && p.layer === 'surface';
      const wantsUp = this.keys.up && p.layer === 'underground';
      if (wantsDown || wantsUp) {
        p.climbing = true;
        p.grounded = false;
        p.vx = 0;
        p.vy = 0;
        p.x = activeLadder.x + (activeLadder.width - JunglePitConstants.PLAYER_W) * 0.5;
      }
    }

    if (p.climbing) {
      const dir = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
      p.y += dir * JunglePitConstants.CLIMB_SPEED * dt;
      if (dir !== 0) {
        p.runCycle += dt * 10;
      }

      const topY = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
      const bottomY = JunglePitConstants.UNDERGROUND_Y - JunglePitConstants.PLAYER_H;

      if (p.y <= topY) {
        p.y = topY;
        p.layer = 'surface';
        p.climbing = false;
        p.grounded = true;
      } else if (p.y >= bottomY) {
        p.y = bottomY;
        p.layer = 'underground';
        p.climbing = false;
        p.grounded = true;
      } else if ((this.keys.left || this.keys.right) && p.jumpBufferTimer > 0) {
        p.climbing = false;
        p.jumpBufferTimer = 0;
        p.vy = JunglePitConstants.JUMP_VELOCITY * 0.85;
        this.audio.play('jump');
      }
      return;
    }

    // 3. Horizontal movement
    const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (moveDir !== 0) {
      p.facing = moveDir > 0 ? 1 : -1;
      p.vx = moveDir * JunglePitConstants.RUN_SPEED;
      if (p.grounded) {
        p.runCycle += dt * 14;
      }
    } else if (p.grounded) {
      p.vx = 0;
    } else {
      p.vx *= Math.pow(0.18, dt);
    }

    const prevX = p.x;
    p.x += p.vx * dt;
    this.resolveWallCollisions(prevX);

    // 4. Jump (with coyote time + jump buffer)
    if (p.grounded) {
      p.coyoteTimer = JunglePitConstants.COYOTE_TIME;
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = JunglePitConstants.JUMP_VELOCITY;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      this.audio.play('jump');
    }

    // 5. Gravity & vertical floor / platform resolution
    p.vy += JunglePitConstants.GRAVITY * dt;
    const prevBottom = p.y + JunglePitConstants.PLAYER_H;
    p.y += p.vy * dt;

    if (p.layer === 'surface') {
      this.resolveSurfaceVertical(prevBottom);
      this.tryGrabVine();
    } else {
      this.resolveUndergroundVertical();
    }

    // 6. Screen transitions
    this.handleScreenBounds();
  }

  private resolveSurfaceVertical(prevBottom: number): void {
    const p = this.player;
    const pBottom = p.y + JunglePitConstants.PLAYER_H;
    const pLeft = p.x + 5;
    const pRight = p.x + JunglePitConstants.PLAYER_W - 5;
    const pCenterX = p.x + JunglePitConstants.PLAYER_W * 0.5;

    // Check closed crocodile stepping stones first
    if (
      p.vy >= 0 &&
      prevBottom <= JunglePitConstants.SURFACE_Y + 8 &&
      pBottom >= JunglePitConstants.SURFACE_Y - 2
    ) {
      for (const croc of this.currentScreen.crocs) {
        if (pRight > croc.x + 4 && pLeft < croc.x + croc.width - 4) {
          if (!JunglePitEngineService.isCrocMouthOpen(croc, this.elapsedTime)) {
            p.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
            p.vy = 0;
            p.grounded = true;
            return;
          }
          // Landed on an open crocodile jaw!
          this.handlePlayerHit();
          return;
        }
      }
    }

    // Check if over an open pit
    const overlappingPit = this.findOpenPitUnder(pCenterX);

    if (!overlappingPit) {
      if (
        pBottom >= JunglePitConstants.SURFACE_Y &&
        p.vy >= 0 &&
        prevBottom <= JunglePitConstants.SURFACE_Y + 14
      ) {
        p.y = JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H;
        p.vy = 0;
        p.grounded = true;
      } else {
        p.grounded = false;
      }
      return;
    }

    p.grounded = false;

    // Falling into pit
    if (pBottom > JunglePitConstants.SURFACE_Y + 26) {
      if (overlappingPit.kind === 'shaft') {
        // Shaft drops safely into underground tunnel
        p.layer = 'underground';
        p.y = JunglePitConstants.UNDERGROUND_TOP + 6;
        p.vy = Math.min(p.vy, 240);
      } else {
        this.handlePlayerHit();
      }
    }
  }

  private resolveUndergroundVertical(): void {
    const p = this.player;
    if (p.y < JunglePitConstants.UNDERGROUND_TOP) {
      p.y = JunglePitConstants.UNDERGROUND_TOP;
      if (p.vy < 0) {
        p.vy = 0;
      }
    }

    const floorTop = JunglePitConstants.UNDERGROUND_Y - JunglePitConstants.PLAYER_H;
    if (p.y >= floorTop) {
      p.y = floorTop;
      p.vy = 0;
      p.grounded = true;
    } else {
      p.grounded = false;
    }
  }

  private tryGrabVine(): void {
    const p = this.player;
    if (p.grounded || p.vineCooldown > 0 || p.onVineIndex !== null) {
      return;
    }

    const pCenterX = p.x + JunglePitConstants.PLAYER_W * 0.5;
    const pHandsY = p.y + 10;

    for (let i = 0; i < this.currentScreen.vines.length; i++) {
      const vine = this.currentScreen.vines[i];
      const tip = JunglePitEngineService.getVineTip(vine, this.elapsedTime);
      // Allow grabbing anywhere along lower 40% of the vine
      const midX = vine.anchorX + (tip.x - vine.anchorX) * 0.72;
      const midY = 26 + (tip.y - 26) * 0.72;

      const distTip = Math.hypot(pCenterX - tip.x, pHandsY - tip.y);
      const distMid = Math.hypot(pCenterX - midX, pHandsY - midY);

      if (distTip < 32 || distMid < 26) {
        p.onVineIndex = i;
        p.vy = 0;
        p.jumpBufferTimer = 0;
        this.audio.play('vine');
        return;
      }
    }
  }

  private resolveWallCollisions(prevX: number): void {
    const p = this.player;
    for (const wall of this.currentScreen.walls) {
      if (wall.layer !== p.layer) {
        continue;
      }
      const overlapX = p.x + JunglePitConstants.PLAYER_W > wall.x && p.x < wall.x + wall.width;
      if (overlapX) {
        if (prevX + JunglePitConstants.PLAYER_W <= wall.x) {
          p.x = wall.x - JunglePitConstants.PLAYER_W;
        } else if (prevX >= wall.x + wall.width) {
          p.x = wall.x + wall.width;
        } else {
          p.x = prevX;
        }
        p.vx = 0;
      }
    }
  }

  private handleScreenBounds(): void {
    const p = this.player;
    if (p.x + JunglePitConstants.PLAYER_W >= JunglePitConstants.WIDTH - 6) {
      if (this.screenIndex() < this.currentStage.screens.length - 1) {
        this.loadScreen(this.screenIndex() + 1, 22, p.layer);
      } else {
        p.x = JunglePitConstants.WIDTH - JunglePitConstants.PLAYER_W - 6;
      }
    } else if (p.x <= 6) {
      if (this.screenIndex() > 0) {
        this.loadScreen(
          this.screenIndex() - 1,
          JunglePitConstants.WIDTH - JunglePitConstants.PLAYER_W - 22,
          p.layer,
        );
      } else {
        p.x = 6;
      }
    }
  }

  private checkRelics(): void {
    const p = this.player;
    for (const relic of this.currentScreen.relics) {
      if (relic.layer !== p.layer || this.collectedRelics.has(relic.id)) {
        continue;
      }
      const hit = JunglePitEngineService.aabbOverlap(
        p.x,
        p.y,
        JunglePitConstants.PLAYER_W,
        JunglePitConstants.PLAYER_H,
        relic.x - 14,
        relic.y - 14,
        28,
        28,
      );
      if (hit) {
        this.collectedRelics.add(relic.id);
        this.relicsCollected.set(this.collectedRelics.size);
        this.addScore(relic.points);
        this.audio.play('relic');
        this.addPopup(relic.x, relic.y - 18, `+${relic.points}`, '#facc15');
      }
    }
  }

  private checkHazards(): void {
    const p = this.player;
    if (p.invulnTimer > 0 || p.onVineIndex !== null) {
      return;
    }

    // Generous hitbox padding for fair retro gameplay
    const px = p.x + 5;
    const py = p.y + 6;
    const pw = JunglePitConstants.PLAYER_W - 10;
    const ph = JunglePitConstants.PLAYER_H - 10;

    if (p.layer === 'surface') {
      // Rolling logs
      for (const log of this.activeLogs) {
        const logTop = JunglePitConstants.SURFACE_Y - log.radius * 2 + 4;
        if (
          JunglePitEngineService.aabbOverlap(
            px,
            py,
            pw,
            ph,
            log.x - log.radius + 3,
            logTop,
            log.radius * 2 - 6,
            log.radius * 2 - 4,
          )
        ) {
          this.handlePlayerHit();
          return;
        }
      }

      // Campfires & snakes
      for (const hazard of this.currentScreen.hazards) {
        const hx = hazard.x + 4;
        const hy = JunglePitConstants.SURFACE_Y - hazard.height + 5;
        if (
          JunglePitEngineService.aabbOverlap(
            px,
            py,
            pw,
            ph,
            hx,
            hy,
            hazard.width - 8,
            hazard.height - 5,
          )
        ) {
          this.handlePlayerHit();
          return;
        }
      }

      // Standing on a crocodile that opens its mouth
      if (p.grounded) {
        const pCenterX = p.x + JunglePitConstants.PLAYER_W * 0.5;
        for (const croc of this.currentScreen.crocs) {
          if (
            pCenterX >= croc.x &&
            pCenterX <= croc.x + croc.width &&
            JunglePitEngineService.isCrocMouthOpen(croc, this.elapsedTime)
          ) {
            this.handlePlayerHit();
            return;
          }
        }
      }
    } else {
      // Underground scorpions & bats
      for (const enemy of this.activeEnemies) {
        if (
          JunglePitEngineService.aabbOverlap(px, py, pw, ph, enemy.x - 13, enemy.y - 11, 26, 22)
        ) {
          this.handlePlayerHit();
          return;
        }
      }
    }
  }

  private checkGoal(): void {
    if (!this.currentScreen.hasGoal || this.player.layer !== 'surface') {
      return;
    }
    const goalX = this.currentScreen.goalX ?? 700;
    const pCenterX = this.player.x + JunglePitConstants.PLAYER_W * 0.5;

    if (Math.abs(pCenterX - goalX) < 34) {
      this.stopLoop();
      const bonus = Math.round(
        Math.ceil(this.timeRemaining()) * 15 * this.difficultyConfig().scoreMultiplier,
      );
      this.lastTimeBonus.set(bonus);
      this.score.update((s) => s + bonus);
      this.addScore(1000);

      const nextUnlocked = Math.min(
        JunglePitConstants.TOTAL_STAGES,
        Math.max(this.maxUnlockedStage(), this.stageNumber() + 1),
      );
      this.store.updatePartialState({
        maxUnlockedStage: nextUnlocked,
        bestRelics: Math.max(this.store.state().bestRelics, this.relicsCollected()),
      });

      if (this.stageNumber() >= JunglePitConstants.TOTAL_STAGES) {
        this.status.set('victory');
        this.audio.play('victory');
      } else {
        this.status.set('stage-clear');
        this.audio.play('stageClear');
      }
    }
  }

  private handlePlayerHit(): void {
    this.audio.play('hit');
    this.screenFlash = 1;
    const nextLives = this.lives() - 1;
    this.lives.set(nextLives);

    if (nextLives <= 0) {
      this.status.set('game-over');
      this.stopLoop();
      this.audio.play('gameOver');
      return;
    }

    // Respawn safely on the left side of the current screen on the surface
    const safeX = this.findSafeRespawnX();
    this.player = {
      ...JunglePitEngineService.createInitialPlayer(),
      x: safeX,
      y: JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H,
      layer: 'surface',
      grounded: true,
      invulnTimer: JunglePitConstants.INVULN_DURATION,
    };
  }

  private findSafeRespawnX(): number {
    for (const candidate of [54, 110, 680]) {
      const overPit = this.currentScreen.pits.some(
        (pit) => candidate >= pit.x - 16 && candidate <= pit.x + pit.width + 16,
      );
      const overWall = this.currentScreen.walls.some(
        (w) => w.layer === 'surface' && candidate >= w.x - 20 && candidate <= w.x + w.width + 20,
      );
      if (!overPit && !overWall) {
        return candidate;
      }
    }
    return 44;
  }

  private findOpenPitUnder(centerX: number): PitHazard | null {
    for (const pit of this.currentScreen.pits) {
      const bounds = JunglePitEngineService.getEffectivePitBounds(pit, this.elapsedTime);
      if (bounds.openRatio < 0.12) {
        continue;
      }
      if (centerX > bounds.left + 8 && centerX < bounds.right - 8) {
        return pit;
      }
    }
    return null;
  }

  private findOverlappingLadder(): { x: number; width: number } | null {
    const pCenterX = this.player.x + JunglePitConstants.PLAYER_W * 0.5;
    for (const ladder of this.currentScreen.ladders) {
      if (pCenterX >= ladder.x - 8 && pCenterX <= ladder.x + ladder.width + 8) {
        return ladder;
      }
    }
    return null;
  }

  private addScore(points: number): void {
    const scaled = Math.round(points * this.difficultyConfig().scoreMultiplier);
    const updated = this.score() + scaled;
    this.score.set(updated);
    if (updated > this.highScore()) {
      this.store.updatePartialState({ highScore: updated });
    }
  }

  private addPopup(x: number, y: number, text: string, color: string): void {
    this.popups.push({ x, y, text, color, life: 0.9 });
  }

  private updatePopups(dt: number): void {
    for (const popup of this.popups) {
      popup.y -= 36 * dt;
      popup.life -= dt;
    }
    this.popups = this.popups.filter((popup) => popup.life > 0);
  }

  private startLoop(): void {
    if (!this.isBrowser || this.rafId !== null) {
      return;
    }
    this.lastTimestamp = performance.now();
    const tick = (now: number): void => {
      const dt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      this.step(dt);
      if (this.status() === 'playing') {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null && this.isBrowser) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private emitFrame(): void {
    this.frameCallback?.(this.getRenderSnapshot());
  }

  private clearInputs(): void {
    this.keys.left = false;
    this.keys.right = false;
    this.keys.up = false;
    this.keys.down = false;
    this.keys.jump = false;
  }

  private static createInitialPlayer(): PlayerState {
    return {
      x: 64,
      y: JunglePitConstants.SURFACE_Y - JunglePitConstants.PLAYER_H,
      vx: 0,
      vy: 0,
      facing: 1,
      layer: 'surface',
      grounded: true,
      climbing: false,
      onVineIndex: null,
      vineCooldown: 0,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      invulnTimer: 0,
      runCycle: 0,
    };
  }

  private static aabbOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number,
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }
}
