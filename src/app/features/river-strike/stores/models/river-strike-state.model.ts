import { RiverStrikeDifficulty } from '../../models/difficulty.model';

export interface RiverStrikeState {
  highScore: number;
  maxUnlockedStage: number;
  difficulty: RiverStrikeDifficulty;
}
