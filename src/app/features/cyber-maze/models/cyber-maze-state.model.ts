import { CyberMazeDifficulty } from './difficulty.model';

export interface CyberMazeState {
  readonly highScore: number;
  readonly maxUnlockedStage: number;
  readonly difficulty: CyberMazeDifficulty;
}
