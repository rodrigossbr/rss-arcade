import { AiDifficulty, GameMode } from '../../models/checkers.model';

export interface CheckersSettingsState {
  mode: GameMode;
  difficulty: AiDifficulty;
  playerWins: number;
  opponentWins: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
}
