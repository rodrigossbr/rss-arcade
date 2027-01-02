import { TurboHorizonDifficultyConfig } from '../models/difficulty-config.model';
import { TurboHorizonDifficulty } from '../models/difficulty.model';

export class TurboHorizonDifficultiesData {
  public static readonly DIFFICULTIES: readonly TurboHorizonDifficultyConfig[] = [
    {
      id: 'easy',
      targetMultiplier: 0.78,
      timeMultiplier: 1.2,
      trafficSpeedMultiplier: 0.82,
      gripMultiplier: 1.15,
      scoreMultiplier: 0.85,
    },
    {
      id: 'medium',
      targetMultiplier: 1.0,
      timeMultiplier: 1.0,
      trafficSpeedMultiplier: 1.0,
      gripMultiplier: 1.0,
      scoreMultiplier: 1.0,
    },
    {
      id: 'hard',
      targetMultiplier: 1.22,
      timeMultiplier: 0.88,
      trafficSpeedMultiplier: 1.18,
      gripMultiplier: 0.88,
      scoreMultiplier: 1.35,
    },
  ];

  public static getDifficulty(id: TurboHorizonDifficulty): TurboHorizonDifficultyConfig {
    return this.DIFFICULTIES.find((item) => item.id === id) ?? this.DIFFICULTIES[1];
  }
}
