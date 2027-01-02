import { JunglePitDifficultyConfig } from '../models/difficulty-config.model';
import { JunglePitDifficulty } from '../models/difficulty.model';

export class JunglePitDifficultiesData {
  public static readonly DIFFICULTIES: readonly JunglePitDifficultyConfig[] = [
    {
      id: 'easy',
      lives: 5,
      timeMultiplier: 1.3,
      hazardSpeedMultiplier: 0.78,
      scoreMultiplier: 0.85,
    },
    {
      id: 'medium',
      lives: 3,
      timeMultiplier: 1.0,
      hazardSpeedMultiplier: 1.0,
      scoreMultiplier: 1.0,
    },
    {
      id: 'hard',
      lives: 2,
      timeMultiplier: 0.78,
      hazardSpeedMultiplier: 1.25,
      scoreMultiplier: 1.35,
    },
  ];

  public static getDifficulty(id: JunglePitDifficulty): JunglePitDifficultyConfig {
    return this.DIFFICULTIES.find((item) => item.id === id) ?? this.DIFFICULTIES[1];
  }
}
