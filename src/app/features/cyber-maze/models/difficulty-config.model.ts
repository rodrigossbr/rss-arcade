import { CyberMazeDifficulty } from './difficulty.model';

export interface CyberMazeDifficultyConfig {
  readonly id: CyberMazeDifficulty;
  readonly startingLives: number;
  readonly playerSpeedMult: number;
  readonly ghostSpeedMult: number;
  readonly frightenedDurationSec: number;
  readonly releaseScale: number;
}
