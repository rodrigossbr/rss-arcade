import { CaveRescueDifficulty } from '../../models/difficulty.model';

export interface CaveRescueState {
  highScore: number;
  maxUnlockedStage: number;
  difficulty: CaveRescueDifficulty;
}
