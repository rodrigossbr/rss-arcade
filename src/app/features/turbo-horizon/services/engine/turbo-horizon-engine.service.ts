import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { TurboHorizonDifficultiesData } from '../../data/turbo-horizon-difficulties.data';
import { TurboHorizonStagesData } from '../../data/turbo-horizon-stages.data';
import { TurboHorizonDifficultyConfig } from '../../models/difficulty-config.model';
import { TurboHorizonDifficulty } from '../../models/difficulty.model';
import { TurboHorizonStatus } from '../../models/game-status.model';
import { TurboHorizonInputKey } from '../../models/input-key.model';
import { TurboRenderSnapshot } from '../../models/render-snapshot.model';
import { TurboRivalCar } from '../../models/rival-car.model';
import { TurboStageDefinition } from '../../models/stage-definition.model';
import { TurboWeather } from '../../models/weather.model';
import { TurboHorizonSettingsStore } from '../../stores/turbo-horizon-settings/turbo-horizon-settings.store';
import { TurboHorizonAudioService } from '../audio/turbo-horizon-audio.service';

const CRUISE_SPEED_KMH = 235;
const MAX_SPEED_KMH = 330;
const MIN_SPEED_KMH = 70;
const OFF_ROAD_CAP_KMH = 145;
const OFF_ROAD_THRESHOLD = 0.92;
const LANE_CENTERS: readonly number[] = [-0.62, 0, 0.62];
const RIVAL_COLORS: readonly string[] = [
  '#38bdf8',
  '#facc15',
  '#34d399',
  '#a78bfa',
  '#fb923c',
  '#f472b6',
];
const MAX_DT_SEC = 0.05;

@Injectable({
  providedIn: 'root',
})
export class TurboHorizonEngineService implements OnDestroy {
  private readonly settingsStore = inject(TurboHorizonSettingsStore);
  private readonly audio = inject(TurboHorizonAudioService);

  public readonly status = signal<TurboHorizonStatus>('idle');
  public readonly score = signal(0);
  public readonly highScore = computed(() => this.settingsStore.state().highScore);
  public readonly maxUnlockedStage = computed(() => this.settingsStore.state().maxUnlockedStage);
  public readonly difficulty = computed<TurboHorizonDifficulty>(
    () => this.settingsStore.state().difficulty ?? 'medium',
  );
  public readonly difficultyConfig = computed<TurboHorizonDifficultyConfig>(() =>
    TurboHorizonDifficultiesData.getDifficulty(this.difficulty()),
  );
  public readonly stageNumber = signal(1);
  public readonly currentStage = computed<TurboStageDefinition>(() =>
    TurboHorizonStagesData.getStage(this.stageNumber()),
  );
  public readonly carsPassed = signal(0);
  public readonly carsTarget = signal(18);
  public readonly timeRemaining = signal(55);
  public readonly speedKmh = signal(0);
  public readonly weather = signal<TurboWeather>('day');
  public readonly lastTimeBonus = signal(0);
  public readonly isMuted = this.audio.isMuted;

  private readonly keysPressed = new Set<TurboHorizonInputKey>();
  private frameCallback: ((snapshot: TurboRenderSnapshot) => void) | null = null;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;

  private elapsed = 0;
  private roadDistance = 0;
  private curve = 0;
  private targetCurve = 0;
  private curveTimer = 2.0;
  private playerX = 0;
  private playerVx = 0;
  private steerAngle = 0;
  private invulnTimer = 0;
  private shakeTimer = 0;
  private brakePulseTimer = 0;
  private spawnTimer = 0.6;
  private nextRivalId = 1;
  private rivals: TurboRivalCar[] = [];

  public constructor() {
    this.syncStagePreview(1);
  }

  public ngOnDestroy(): void {
    this.stopGame();
  }

  public registerFrameCallback(cb: ((snapshot: TurboRenderSnapshot) => void) | null): void {
    this.frameCallback = cb;
    this.emitSnapshot();
  }

  public selectPreviewStage(stageNum: number): void {
    if (stageNum >= 1 && stageNum <= this.maxUnlockedStage()) {
      const clamped = Math.floor(stageNum);
      this.stageNumber.set(clamped);
      this.syncStagePreview(clamped);
      this.emitSnapshot();
    }
  }

  public setDifficulty(difficulty: TurboHorizonDifficulty): void {
    this.settingsStore.updatePartialState({ difficulty });
    if (this.status() === 'idle') {
      this.syncStagePreview(this.stageNumber());
      this.emitSnapshot();
    }
  }

  public startStage(stageNum: number = this.stageNumber(), resetScore = true): void {
    const unlocked = this.maxUnlockedStage();
    const clampedStage = Math.max(1, Math.min(unlocked, Math.floor(stageNum)));

    this.cancelLoop();
    this.stageNumber.set(clampedStage);
    if (resetScore) {
      this.score.set(0);
    }
    this.lastTimeBonus.set(0);
    this.keysPressed.clear();
    this.syncStagePreview(clampedStage);

    this.carsPassed.set(0);
    this.speedKmh.set(140);
    this.elapsed = 0;
    this.roadDistance = 0;
    this.curve = 0;
    this.targetCurve = 0;
    this.curveTimer = 2.0;
    this.playerX = 0;
    this.playerVx = 0;
    this.steerAngle = 0;
    this.invulnTimer = 0;
    this.shakeTimer = 0;
    this.brakePulseTimer = 0;
    this.spawnTimer = 0.45;
    this.rivals = [];
    this.audio.resetThrottle();

    this.status.set('playing');
    this.audio.startEngine();
    this.emitSnapshot();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public startNewChampionship(): void {
    this.startStage(1, true);
  }

  public nextStage(): void {
    if (this.stageNumber() < TurboHorizonStagesData.TOTAL_STAGES) {
      this.startStage(this.stageNumber() + 1, false);
    } else {
      this.startNewChampionship();
    }
  }

  public retryCurrentStage(): void {
    this.startStage(this.stageNumber(), true);
  }

  public togglePause(): void {
    if (this.status() === 'playing') {
      this.cancelLoop();
      this.audio.stopEngine();
      this.keysPressed.clear();
      this.status.set('paused');
      this.emitSnapshot();
    } else if (this.status() === 'paused') {
      this.status.set('playing');
      this.audio.startEngine();
      this.lastTimestamp = null;
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  public stopGame(): void {
    this.cancelLoop();
    this.audio.stopEngine();
    this.keysPressed.clear();
    this.status.set('idle');
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    if (!this.audio.isMuted() && this.status() === 'playing') {
      this.audio.startEngine();
    }
  }

  public triggerBrakePulse(): void {
    if (this.status() === 'playing') {
      this.brakePulseTimer = 0.42;
    }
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
          this.startNewChampionship();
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
      this.keysPressed.add(mapped);
    }
  }

  public handleKeyUp(event: KeyboardEvent): void {
    const mapped = this.mapKeyCode(event.code);
    if (mapped) {
      this.keysPressed.delete(mapped);
    }
  }

  public setVirtualInput(key: TurboHorizonInputKey, pressed: boolean): void {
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

    const dt = Math.max(0.001, Math.min(MAX_DT_SEC, dtSec));
    const stage = this.currentStage();
    const diff = this.difficultyConfig();

    this.elapsed += dt;
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.brakePulseTimer > 0) {
      this.brakePulseTimer = Math.max(0, this.brakePulseTimer - dt);
    }

    const boosting = this.keysPressed.has('boost');
    const braking = this.keysPressed.has('brake') || this.brakePulseTimer > 0;
    const offRoad = Math.abs(this.playerX) > OFF_ROAD_THRESHOLD;

    // 1. Speed & throttle
    let speed = this.speedKmh();
    let targetSpeed = CRUISE_SPEED_KMH;
    if (braking) {
      targetSpeed = MIN_SPEED_KMH;
    } else if (boosting) {
      targetSpeed = MAX_SPEED_KMH;
      this.audio.play('boost');
    }
    if (offRoad) {
      targetSpeed = Math.min(targetSpeed, OFF_ROAD_CAP_KMH);
    }

    const accelRate = braking ? 280 : speed < targetSpeed ? (boosting ? 155 : 105) : 135;
    if (speed < targetSpeed) {
      speed = Math.min(targetSpeed, speed + accelRate * dt);
    } else {
      speed = Math.max(targetSpeed, speed - accelRate * dt);
    }
    this.speedKmh.set(speed);
    this.audio.updateEngine(speed, boosting, offRoad);
    this.roadDistance += speed * dt * 0.14;

    // 2. Dynamic road curves
    this.curveTimer -= dt;
    if (this.curveTimer <= 0) {
      this.curveTimer = 2.0 + Math.random() * 2.5;
      this.targetCurve = (Math.random() * 2 - 1) * stage.maxCurve;
    }
    this.curve += (this.targetCurve - this.curve) * Math.min(1, dt * 1.4);

    // 3. Steering & snow grip
    const grip = (this.weather() === 'snow' ? 0.54 : 1.0) * diff.gripMultiplier;
    const steerInput =
      (this.keysPressed.has('right') ? 1 : 0) - (this.keysPressed.has('left') ? 1 : 0);
    const desiredVx = steerInput * 1.65;
    this.playerVx += (desiredVx - this.playerVx) * Math.min(1, dt * 7.5 * grip);
    const centrifugal = -this.curve * (speed / 300) * 0.52;
    this.playerX = Math.max(
      -1.28,
      Math.min(1.28, this.playerX + (this.playerVx + centrifugal) * dt),
    );
    this.steerAngle = steerInput * 0.22;

    // 4. Spawn & update rivals
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.trySpawnRival(stage, diff);
      const baseInterval = Math.max(0.45, 1.35 / stage.trafficDensity);
      this.spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
    }

    const activeRivals: TurboRivalCar[] = [];
    for (const rival of this.rivals) {
      const dz = ((speed - rival.speed) / 260) * 0.72 * dt;
      rival.z += dz;

      if (
        !rival.passed &&
        rival.z >= 0.84 &&
        rival.z <= 0.95 &&
        this.invulnTimer <= 0 &&
        Math.abs(this.playerX - rival.laneX) < 0.24
      ) {
        this.audio.play('crash');
        speed = Math.max(MIN_SPEED_KMH, speed * 0.35);
        this.speedKmh.set(speed);
        this.shakeTimer = 0.35;
        this.invulnTimer = 1.1;
        this.playerX += this.playerX >= rival.laneX ? 0.22 : -0.22;
        this.playerX = Math.max(-1.2, Math.min(1.2, this.playerX));
      }

      if (!rival.passed && rival.z > 0.95) {
        rival.passed = true;
        this.carsPassed.update((n) => n + 1);
        this.score.update((s) => s + Math.round(100 * diff.scoreMultiplier));
        this.audio.play('overtake');
      }

      if (rival.z >= -0.08 && rival.z <= 1.25) {
        activeRivals.push(rival);
      }
    }
    this.rivals = activeRivals;

    // 5. Weather progression across the stage
    const progress = Math.min(0.999, this.carsPassed() / Math.max(1, this.carsTarget()));
    const seq = stage.weatherSequence;
    const weatherIdx = Math.floor(progress * seq.length);
    const nextWeather = seq[Math.min(seq.length - 1, weatherIdx)];
    if (nextWeather !== this.weather()) {
      this.weather.set(nextWeather);
    }

    // 6. Stage clear / victory check
    if (this.carsPassed() >= this.carsTarget()) {
      this.completeStage();
      this.emitSnapshot();
      return;
    }

    // 7. Timer countdown
    const nextTime = Math.max(0, this.timeRemaining() - dt);
    this.timeRemaining.set(nextTime);
    if (nextTime > 0 && nextTime <= 10) {
      this.audio.play('lowTime');
    }
    if (nextTime <= 0) {
      this.cancelLoop();
      this.audio.stopEngine();
      this.keysPressed.clear();
      this.audio.play('gameOver');
      this.status.set('game-over');
      this.persistProgress(this.score(), this.stageNumber());
    }

    this.emitSnapshot();
  }

  public getCurrentSnapshot(): TurboRenderSnapshot {
    const offRoad = Math.abs(this.playerX) > OFF_ROAD_THRESHOLD;
    return {
      stage: this.currentStage(),
      weather: this.weather(),
      roadDistance: this.roadDistance,
      curve: this.curve,
      playerX: this.playerX,
      steerAngle: this.steerAngle,
      speedKmh: this.speedKmh(),
      maxSpeedKmh: MAX_SPEED_KMH,
      boosting: this.keysPressed.has('boost'),
      braking: this.keysPressed.has('brake') || this.brakePulseTimer > 0,
      offRoad,
      invulnTimer: this.invulnTimer,
      shakeTimer: this.shakeTimer,
      rivals: this.rivals,
      elapsed: this.elapsed,
    };
  }

  private trySpawnRival(stage: TurboStageDefinition, diff: TurboHorizonDifficultyConfig): void {
    const nearHorizon = this.rivals.filter((car) => car.z < 0.24);
    if (nearHorizon.length >= 2) {
      return;
    }

    const freeLanes = LANE_CENTERS.filter(
      (lane) => !nearHorizon.some((car) => Math.abs(car.laneX - lane) < 0.42),
    );
    if (freeLanes.length === 0) {
      return;
    }

    const chosenLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
    const jitter = (Math.random() - 0.5) * 0.1;
    const color = RIVAL_COLORS[Math.floor(Math.random() * RIVAL_COLORS.length)];
    const speed = (stage.baseRivalSpeed + (Math.random() * 28 - 10)) * diff.trafficSpeedMultiplier;

    this.rivals.push({
      id: this.nextRivalId++,
      laneX: Math.max(-0.82, Math.min(0.82, chosenLane + jitter)),
      z: 0.02,
      speed,
      color,
      passed: false,
    });
  }

  private syncStagePreview(stageNum: number): void {
    const stage = TurboHorizonStagesData.getStage(stageNum);
    const diff = this.difficultyConfig();
    this.carsTarget.set(Math.max(10, Math.round(stage.targetOvertakes * diff.targetMultiplier)));
    this.timeRemaining.set(Math.round(stage.timeLimit * diff.timeMultiplier));
    this.weather.set(stage.weatherSequence[0]);
  }

  private completeStage(): void {
    this.cancelLoop();
    this.audio.stopEngine();
    this.keysPressed.clear();

    const diff = this.difficultyConfig();
    const bonus = Math.round(
      (this.stageNumber() * 500 + Math.ceil(this.timeRemaining()) * 25) * diff.scoreMultiplier,
    );
    const totalScore = this.score() + bonus;

    this.lastTimeBonus.set(bonus);
    this.score.set(totalScore);

    const nextUnlocked = Math.min(TurboHorizonStagesData.TOTAL_STAGES, this.stageNumber() + 1);
    this.persistProgress(totalScore, nextUnlocked);

    if (this.stageNumber() >= TurboHorizonStagesData.TOTAL_STAGES) {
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

  private mapKeyCode(code: string): TurboHorizonInputKey | null {
    switch (code) {
      case 'ArrowLeft':
      case 'KeyA':
        return 'left';
      case 'ArrowRight':
      case 'KeyD':
        return 'right';
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        return 'boost';
      case 'ArrowDown':
      case 'KeyS':
        return 'brake';
      default:
        return null;
    }
  }
}
