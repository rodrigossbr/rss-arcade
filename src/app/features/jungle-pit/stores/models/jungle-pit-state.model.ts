import { JunglePitDifficulty } from '../../models/difficulty.model';

export interface JunglePitProgressState {
  highScore: number;
  maxUnlockedStage: number;
  bestRelics: number;
  difficulty: JunglePitDifficulty;
}
