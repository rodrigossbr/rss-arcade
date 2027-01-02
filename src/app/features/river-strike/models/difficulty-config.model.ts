import { RiverStrikeDifficulty } from './difficulty.model';

export interface RiverStrikeDifficultyConfig {
  id: RiverStrikeDifficulty;
  speedMultiplier: number;
  fuelDrainMultiplier: number;
  spawnMultiplier: number;
  fuelRatioMultiplier: number;
  fuelPitySlices: number;
  scoreMultiplier: number;
  extraBridgeHp: number;
}
