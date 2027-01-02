import { TurboHorizonDifficulty } from '../../models/difficulty.model';

export interface TurboHorizonState {
  highScore: number;
  maxUnlockedStage: number;
  difficulty: TurboHorizonDifficulty;
}
