import { CaveRescueDifficulty } from './difficulty.model';

export interface CaveRescueDifficultyConfig {
  id: CaveRescueDifficulty;
  lives: number;
  dynamite: number;
  powerDrainMultiplier: number;
  enemySpeedMultiplier: number;
  scoreMultiplier: number;
}
