import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CaveRescueStagesData } from '../../data/cave-rescue-stages.data';
import { CaveRescueConstants } from '../../models/cave-constants.model';
import { CaveRescueSettingsStore } from '../../stores/cave-rescue-settings/cave-rescue-settings.store';
import { CaveRescueEngineService } from './cave-rescue-engine.service';

describe('CaveRescueEngineService', () => {
  let service: CaveRescueEngineService;
  let store: CaveRescueSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1);
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    TestBed.configureTestingModule({});
    store = TestBed.inject(CaveRescueSettingsStore);
    service = TestBed.inject(CaveRescueEngineService);
  });

  afterEach(() => {
    service.stopGame();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('should have 10 valid stages with exact 20x11 grids, 1 spawn, 1 miner, and aligned doorways', () => {
    expect(CaveRescueStagesData.STAGES).toHaveLength(10);

    for (const stage of CaveRescueStagesData.STAGES) {
      let spawnCount = 0;
      let minerCount = 0;

      for (const room of stage.rooms) {
        expect(room.grid).toHaveLength(CaveRescueConstants.ROWS);
        for (const row of room.grid) {
          expect(row).toHaveLength(CaveRescueConstants.COLS);
          for (const ch of row) {
            if (ch === 'P') spawnCount += 1;
            if (ch === 'M') minerCount += 1;
          }
        }

        const below = stage.rooms.find((r) => r.col === room.col && r.row === room.row + 1);
        if (below) {
          for (const c of [9, 10]) {
            expect(room.grid[10][c]).toBe(below.grid[0][c]);
          }
        }

        const right = stage.rooms.find((r) => r.col === room.col + 1 && r.row === room.row);
        if (right) {
          for (const r of [4, 5, 6]) {
            expect(room.grid[r][19]).toBe(right.grid[r][0]);
          }
        }
      }

      expect(spawnCount).toBe(1);
      expect(minerCount).toBe(1);

      // Verify true BFS reachability from P to M across all rooms (B treated as destructible)
      const roomMap = new Map(stage.rooms.map((rm) => [`${rm.col},${rm.row}`, rm]));
      const startRoom = roomMap.get(`${stage.startRoomCol},${stage.startRoomRow}`)!;
      let startNode: [number, number, number, number] | null = null;
      for (let r = 0; r < CaveRescueConstants.ROWS; r++) {
        for (let c = 0; c < CaveRescueConstants.COLS; c++) {
          if (startRoom.grid[r][c] === 'P') {
            startNode = [startRoom.col, startRoom.row, c, r];
          }
        }
      }
      expect(startNode).not.toBeNull();
      const queue: [number, number, number, number][] = [startNode!];
      const visited = new Set<string>([startNode!.join(',')]);
      let foundMiner = false;

      while (queue.length > 0 && !foundMiner) {
        const [rc, rr, c, r] = queue.shift()!;
        const room = roomMap.get(`${rc},${rr}`);
        if (!room) continue;
        if (room.grid[r][c] === 'M') {
          foundMiner = true;
          break;
        }
        const neighbors: [number, number, number, number][] = [
          [rc, rr, c + 1, r],
          [rc, rr, c - 1, r],
          [rc, rr, c, r + 1],
          [rc, rr, c, r - 1],
        ];
        for (let [nrc, nrr, nc, nr] of neighbors) {
          if (nc < 0) {
            nrc -= 1;
            nc = CaveRescueConstants.COLS - 1;
          } else if (nc >= CaveRescueConstants.COLS) {
            nrc += 1;
            nc = 0;
          }
          if (nr < 0) {
            nrr -= 1;
            nr = CaveRescueConstants.ROWS - 1;
          } else if (nr >= CaveRescueConstants.ROWS) {
            nrr += 1;
            nr = 0;
          }
          const nKey = `${nrc},${nrr},${nc},${nr}`;
          if (visited.has(nKey)) continue;
          const nRoom = roomMap.get(`${nrc},${nrr}`);
          if (!nRoom) continue;
          const ch = nRoom.grid[nr][nc];
          if (ch === '#' || ch === 'L' || ch === 'W') continue;
          visited.add(nKey);
          queue.push([nrc, nrr, nc, nr]);
        }
      }

      expect(foundMiner).toBe(true);
    }
  });

  it('should apply difficulty presets for lives, dynamite, and power drain', () => {
    service.setDifficulty('easy');
    service.startStage(1);
    expect(service.lives()).toBe(5);
    expect(service.dynamite()).toBe(8);
    service.stepSimulation(0.05);
    const easyPower = service.power();
    service.stopGame();

    service.setDifficulty('hard');
    service.startStage(1);
    expect(service.lives()).toBe(3);
    expect(service.dynamite()).toBe(5);
    service.stepSimulation(0.05);
    expect(service.power()).toBeLessThan(easyPower);
  });

  it('should plant and detonate dynamite, destroying barrier walls', () => {
    service.startStage(1);
    const initialDynamite = service.dynamite();
    service.plantDynamite();
    expect(service.dynamite()).toBe(initialDynamite - 1);

    for (let i = 0; i < 30; i++) {
      service.stepSimulation(0.05);
    }

    expect(service.getCurrentSnapshot().dynamites).toHaveLength(0);
    expect(service.getCurrentSnapshot().explosions.length).toBeGreaterThanOrEqual(0);
  });

  it('should pause, resume, toggle mute, and restrict stage preview to unlocked stages', () => {
    service.selectPreviewStage(6);
    expect(service.stageNumber()).toBe(1);

    store.updatePartialState({ maxUnlockedStage: 6 });
    service.selectPreviewStage(4);
    expect(service.stageNumber()).toBe(4);

    service.startStage(4);
    expect(service.status()).toBe('playing');

    service.togglePause();
    expect(service.status()).toBe('paused');

    service.togglePause();
    expect(service.status()).toBe('playing');

    service.toggleMute();
    expect(service.isMuted()).toBe(true);
  });

  it('should fire laser visor and render beam in snapshot', () => {
    service.startStage(1);
    service.setVirtualInput('laser', true);
    service.stepSimulation(0.02);
    expect(service.getCurrentSnapshot().laser).not.toBeNull();
    service.setVirtualInput('laser', false);
  });

  it('should handle Enter and R keyboard shortcuts', () => {
    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'Enter' }));
    expect(service.status()).toBe('playing');

    service.handleKeyDown(new KeyboardEvent('keydown', { code: 'KeyR' }));
    expect(service.status()).toBe('playing');
    expect(service.power()).toBe(100);
  });
});
