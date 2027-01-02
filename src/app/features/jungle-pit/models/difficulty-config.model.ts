import { JunglePitDifficulty } from './difficulty.model';

export interface JunglePitDifficultyConfig {
  id: JunglePitDifficulty;
  lives: number;
  timeMultiplier: number;
  hazardSpeedMultiplier: number;
  scoreMultiplier: number;
}
