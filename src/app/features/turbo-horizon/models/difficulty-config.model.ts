import { TurboHorizonDifficulty } from './difficulty.model';

export interface TurboHorizonDifficultyConfig {
  id: TurboHorizonDifficulty;
  targetMultiplier: number;
  timeMultiplier: number;
  trafficSpeedMultiplier: number;
  gripMultiplier: number;
  scoreMultiplier: number;
}
