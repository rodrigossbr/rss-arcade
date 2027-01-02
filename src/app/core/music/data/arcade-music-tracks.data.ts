import { ArcadeMusicGameId } from '../models/music-game-id.model';
import { ArcadeMusicTrack } from '../models/music-track.model';

export class ArcadeMusicTracksData {
  private static readonly STAGE_ROOTS: readonly number[] = [60, 62, 64, 65, 67, 69, 61, 63, 66, 68];

  private static readonly SNAKE_TRACK: ArcadeMusicTrack = {
    tempoBpm: 128,
    leadWave: 'square',
    bassWave: 'triangle',
    leadNotes: [60, 64, 67, 72, 71, 67, 64, 0, 62, 65, 69, 74, 72, 69, 67, 0],
    bassNotes: [48, 0, 48, 0, 43, 0, 43, 0, 50, 0, 50, 0, 43, 0, 45, 0],
    volume: 0.036,
  };

  private static readonly CHECKERS_TRACK: ArcadeMusicTrack = {
    tempoBpm: 86,
    leadWave: 'sine',
    bassWave: 'triangle',
    leadNotes: [64, 0, 67, 0, 71, 0, 67, 0, 62, 0, 66, 0, 69, 0, 64, 0],
    bassNotes: [40, 0, 0, 0, 47, 0, 0, 0, 45, 0, 0, 0, 43, 0, 42, 0],
    volume: 0.03,
  };

  private static readonly RIVER_STRIKE_LEAD: readonly (readonly number[])[] = [
    [0, 3, 7, 12, 10, 7, 3, 5, 0, 3, 7, 10, 12, 10, 7, 0],
    [0, 0, 7, 10, 12, 7, 5, 3, 0, 5, 8, 12, 10, 7, 5, 3],
    [0, 7, 5, 3, 0, 7, 10, 12, 15, 12, 10, 7, 5, 7, 3, 0],
    [0, 4, 7, 11, 12, 11, 7, 4, 2, 5, 9, 12, 14, 12, 9, 5],
  ];

  private static readonly JUNGLE_PIT_LEAD: readonly (readonly number[])[] = [
    [0, 0, 3, 5, 7, 5, 3, 0, 0, 3, 7, 10, 7, 5, 3, 0],
    [0, 5, 7, 0, 10, 7, 5, 3, 0, 3, 5, 7, 3, 0, 2, 3],
    [0, 7, 0, 3, 5, 0, 10, 7, 8, 7, 5, 3, 5, 3, 2, 0],
    [0, 4, 7, 0, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 2],
  ];

  private static readonly CAVE_RESCUE_LEAD: readonly (readonly number[])[] = [
    [0, 0, 3, 0, 6, 0, 7, 0, 6, 0, 3, 0, 1, 0, 0, 0],
    [0, 3, 7, 0, 8, 7, 3, 0, 0, 1, 5, 0, 7, 5, 1, 0],
    [0, 0, 7, 6, 3, 0, 10, 7, 6, 0, 3, 1, 0, 0, 7, 0],
    [0, 2, 3, 7, 0, 10, 8, 7, 3, 0, 2, 3, 7, 3, 2, 0],
  ];

  private static readonly TURBO_HORIZON_LEAD: readonly (readonly number[])[] = [
    [0, 12, 7, 12, 3, 12, 7, 10, 0, 12, 7, 12, 5, 10, 7, 3],
    [0, 7, 12, 15, 12, 10, 7, 5, 0, 7, 12, 14, 15, 12, 10, 7],
    [0, 4, 7, 12, 11, 7, 4, 0, 2, 5, 9, 14, 12, 9, 7, 4],
    [0, 10, 7, 12, 15, 12, 10, 7, 3, 7, 10, 15, 14, 10, 7, 3],
  ];

  private static readonly CYBER_MAZE_LEAD: readonly (readonly number[])[] = [
    [0, 12, 7, 4, 12, 7, 8, 0, 2, 14, 9, 6, 14, 9, 10, 0],
    [0, 4, 7, 12, 7, 4, 0, 10, 0, 5, 8, 12, 8, 5, 3, 0],
    [0, 12, 11, 10, 7, 5, 7, 12, 0, 10, 9, 7, 5, 3, 5, 7],
    [0, 7, 10, 12, 15, 12, 10, 7, 3, 7, 10, 14, 12, 10, 7, 3],
  ];

  public static getTrack(gameId: ArcadeMusicGameId, stageNumber = 1): ArcadeMusicTrack {
    if (gameId === 'snake') {
      return this.SNAKE_TRACK;
    }
    if (gameId === 'checkers') {
      return this.CHECKERS_TRACK;
    }

    const idx = Math.max(0, Math.min(9, Math.floor(stageNumber) - 1));
    const root = this.STAGE_ROOTS[idx];
    const bassRoot = root - 24;

    switch (gameId) {
      case 'river-strike':
        return {
          tempoBpm: 134 + idx * 3.5,
          leadWave: 'square',
          bassWave: 'sawtooth',
          leadNotes: this.transpose(this.RIVER_STRIKE_LEAD[idx % 4], root),
          bassNotes: this.buildDrivingBass(bassRoot, idx),
          volume: 0.036,
        };
      case 'jungle-pit':
        return {
          tempoBpm: 118 + idx * 3.3,
          leadWave: 'triangle',
          bassWave: 'square',
          leadNotes: this.transpose(this.JUNGLE_PIT_LEAD[idx % 4], root),
          bassNotes: this.buildSyncBass(bassRoot, idx),
          volume: 0.04,
        };
      case 'cave-rescue':
        return {
          tempoBpm: 110 + idx * 3.5,
          leadWave: 'triangle',
          bassWave: 'sawtooth',
          leadNotes: this.transpose(this.CAVE_RESCUE_LEAD[idx % 4], root - 2),
          bassNotes: this.buildPulseBass(bassRoot - 2, idx),
          volume: 0.038,
        };
      case 'turbo-horizon':
        return {
          tempoBpm: 142 + idx * 3.8,
          leadWave: 'sawtooth',
          bassWave: 'sawtooth',
          leadNotes: this.transpose(this.TURBO_HORIZON_LEAD[idx % 4], root),
          bassNotes: this.buildDrivingBass(bassRoot, idx + 1),
          volume: 0.034,
        };
      case 'cyber-maze':
        return {
          tempoBpm: 132 + idx * 3.6,
          leadWave: 'square',
          bassWave: 'triangle',
          leadNotes: this.transpose(this.CYBER_MAZE_LEAD[idx % 4], root),
          bassNotes: this.buildSyncBass(bassRoot, idx + 2),
          volume: 0.035,
        };
    }
  }

  private static transpose(pattern: readonly number[], root: number): readonly number[] {
    return pattern.map((offset) => (offset === 0 ? 0 : root + offset));
  }

  private static buildDrivingBass(root: number, variant: number): readonly number[] {
    const fifth = root + 7;
    const alt = root + (variant % 2 === 0 ? 3 : 5);
    return [root, 0, root, 0, alt, 0, alt, 0, fifth, 0, fifth, 0, root + 12, 0, fifth, 0];
  }

  private static buildSyncBass(root: number, variant: number): readonly number[] {
    const shift = variant % 2 === 0 ? 7 : 5;
    return [
      root,
      0,
      0,
      root,
      root + shift,
      0,
      root,
      0,
      root + 3,
      0,
      0,
      root + shift,
      root,
      0,
      root + shift,
      0,
    ];
  }

  private static buildPulseBass(root: number, variant: number): readonly number[] {
    const tension = variant % 2 === 0 ? 6 : 1;
    return [root, 0, 0, 0, root + 3, 0, 0, 0, root + tension, 0, 0, 0, root, 0, root + 7, 0];
  }
}
