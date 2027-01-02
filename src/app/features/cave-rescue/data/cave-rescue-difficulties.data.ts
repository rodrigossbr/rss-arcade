import { CaveRescueDifficultyConfig } from '../models/difficulty-config.model';
import { CaveRescueDifficulty } from '../models/difficulty.model';

export class CaveRescueDifficultiesData {
  public static readonly DIFFICULTIES: readonly CaveRescueDifficultyConfig[] = [
    {
      id: 'easy',
      lives: 5,
      dynamite: 8,
      powerDrainMultiplier: 0.72,
      enemySpeedMultiplier: 0.8,
      scoreMultiplier: 0.85,
    },
    {
      id: 'medium',
      lives: 4,
      dynamite: 6,
      powerDrainMultiplier: 1.0,
      enemySpeedMultiplier: 1.0,
      scoreMultiplier: 1.0,
    },
    {
      id: 'hard',
      lives: 3,
      dynamite: 5,
      powerDrainMultiplier: 1.32,
      enemySpeedMultiplier: 1.24,
      scoreMultiplier: 1.35,
    },
  ];

  public static getDifficulty(id: CaveRescueDifficulty): CaveRescueDifficultyConfig {
    return this.DIFFICULTIES.find((item) => item.id === id) ?? this.DIFFICULTIES[1];
  }
}
