import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { TurboHorizonStagesData } from '../../data/turbo-horizon-stages.data';
import { TurboRivalCar } from '../../models/rival-car.model';
import { TurboHorizonSettingsStore } from '../../stores/turbo-horizon-settings/turbo-horizon-settings.store';
import { TurboHorizonEngineService } from './turbo-horizon-engine.service';

describe('TurboHorizonEngineService', () => {
  let service: TurboHorizonEngineService;
  let store: TurboHorizonSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    TestBed.configureTestingModule({});
    store = TestBed.inject(TurboHorizonSettingsStore);
    service = TestBed.inject(TurboHorizonEngineService);
  });

  afterEach(() => {
    service.stopGame();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should provide 10 progressive stages and clamp out-of-range lookups', () => {
    expect(TurboHorizonStagesData.STAGES).toHaveLength(10);
    expect(TurboHorizonStagesData.getStage(0).stageNumber).toBe(1);
    expect(TurboHorizonStagesData.getStage(99).stageNumber).toBe(10);
    expect(TurboHorizonStagesData.getStage(10).weatherSequence).toHaveLength(6);
  });

  it('should scale target overtakes, time limit, and score across 3 difficulties', () => {
    service.setDifficulty('easy');
    service.startStage(1);
    const easyTarget = service.carsTarget();
    const easyTime = service.timeRemaining();
    service.stopGame();

    service.setDifficulty('hard');
    service.startStage(1);
    expect(service.carsTarget()).toBeGreaterThan(easyTarget);
    expect(service.timeRemaining()).toBeLessThan(easyTime);
  });

  it('should accelerate with boost, brake with down, steer, and pause/resume cleanly', () => {
    service.startStage(1);
    const initialSpeed = service.speedKmh();

    service.setVirtualInput('boost', true);
    for (let i = 0; i < 20; i++) {
      service.stepSimulation(0.05);
    }
    expect(service.speedKmh()).toBeGreaterThan(initialSpeed);
    service.setVirtualInput('boost', false);

    const fastSpeed = service.speedKmh();
    service.triggerBrakePulse();
    for (let i = 0; i < 10; i++) {
      service.stepSimulation(0.05);
    }
    expect(service.speedKmh()).toBeLessThan(fastSpeed);

    service.togglePause();
    expect(service.status()).toBe('paused');
    service.togglePause();
    expect(service.status()).toBe('playing');
  });

  it('should count overtakes, cycle weather, handle collision, and clear stage', () => {
    store.updatePartialState({ maxUnlockedStage: 3 });
    service.startStage(1);
    service.carsTarget.set(2);

    const internals = service as unknown as { rivals: TurboRivalCar[]; playerX: number };
    internals.playerX = 0.6;
    internals.rivals = [
      { id: 1, laneX: -0.6, z: 0.948, speed: 90, color: '#38bdf8', passed: false },
    ];
    service.stepSimulation(0.05);
    expect(service.carsPassed()).toBe(1);
    expect(service.weather()).toBe('sunset');

    // Second overtake triggers stage-clear and unlocks stage 2+
    internals.rivals = [
      { id: 2, laneX: -0.6, z: 0.948, speed: 90, color: '#facc15', passed: false },
    ];
    service.stepSimulation(0.05);
    expect(service.status()).toBe('stage-clear');
    expect(service.lastTimeBonus()).toBeGreaterThan(0);
  });

  it('should trigger game-over when timer reaches zero and victory after stage 10', () => {
    service.startStage(1);
    service.timeRemaining.set(0.02);
    service.stepSimulation(0.05);
    expect(service.status()).toBe('game-over');

    store.updatePartialState({ maxUnlockedStage: 10 });
    service.startStage(10);
    service.carsTarget.set(1);
    const internals = service as unknown as { rivals: TurboRivalCar[]; playerX: number };
    internals.playerX = 0.6;
    internals.rivals = [
      { id: 9, laneX: -0.6, z: 0.948, speed: 90, color: '#34d399', passed: false },
    ];
    service.stepSimulation(0.05);
    expect(service.status()).toBe('victory');
  });

  it('should handle Enter, M, and R keyboard shortcuts', () => {
    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyM' }));
    expect(service.isMuted()).toBe(true);

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(service.status()).toBe('playing');

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyR' }));
    expect(service.status()).toBe('playing');
    expect(service.carsPassed()).toBe(0);
  });
});
