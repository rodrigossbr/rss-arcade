import { RiverStrikeDifficultyConfig } from '../models/difficulty-config.model';
import { RiverStrikeDifficulty } from '../models/difficulty.model';

export class RiverStrikeDifficultiesData {
  public static readonly DIFFICULTIES: readonly RiverStrikeDifficultyConfig[] = [
    {
      id: 'easy',
      speedMultiplier: 0.85,
      fuelDrainMultiplier: 0.75,
      spawnMultiplier: 0.82,
      fuelRatioMultiplier: 1.25,
      fuelPitySlices: 48,
      scoreMultiplier: 0.85,
      extraBridgeHp: 0,
    },
    {
      id: 'medium',
      speedMultiplier: 1.0,
      fuelDrainMultiplier: 1.0,
      spawnMultiplier: 1.0,
      fuelRatioMultiplier: 1.0,
      fuelPitySlices: 68,
      scoreMultiplier: 1.0,
      extraBridgeHp: 0,
    },
    {
      id: 'hard',
      speedMultiplier: 1.18,
      fuelDrainMultiplier: 1.32,
      spawnMultiplier: 1.25,
      fuelRatioMultiplier: 0.78,
      fuelPitySlices: 86,
      scoreMultiplier: 1.35,
      extraBridgeHp: 1,
    },
  ];

  public static getDifficulty(id: RiverStrikeDifficulty): RiverStrikeDifficultyConfig {
    return this.DIFFICULTIES.find((item) => item.id === id) ?? this.DIFFICULTIES[1];
  }
}
