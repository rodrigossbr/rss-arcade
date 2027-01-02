import { CyberMazeDifficultyConfig } from '../models/difficulty-config.model';
import { CyberMazeDifficulty } from '../models/difficulty.model';

export class CyberMazeDifficultiesData {
  public static readonly DIFFICULTIES: readonly CyberMazeDifficultyConfig[] = [
    {
      id: 'easy',
      startingLives: 4,
      playerSpeedMult: 1.04,
      ghostSpeedMult: 0.82,
      frightenedDurationSec: 9.0,
      releaseScale: 1.3,
    },
    {
      id: 'medium',
      startingLives: 3,
      playerSpeedMult: 1.0,
      ghostSpeedMult: 1.0,
      frightenedDurationSec: 7.0,
      releaseScale: 1.0,
    },
    {
      id: 'hard',
      startingLives: 2,
      playerSpeedMult: 1.02,
      ghostSpeedMult: 1.18,
      frightenedDurationSec: 5.0,
      releaseScale: 0.72,
    },
  ];

  public static getDifficulty(id: CyberMazeDifficulty): CyberMazeDifficultyConfig {
    return (
      CyberMazeDifficultiesData.DIFFICULTIES.find((item) => item.id === id) ??
      CyberMazeDifficultiesData.DIFFICULTIES[1]
    );
  }
}
