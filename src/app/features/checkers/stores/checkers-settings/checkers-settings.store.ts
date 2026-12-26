import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { CheckersSettingsState } from '../models/checkers-state.model';

@Injectable({
  providedIn: 'root',
})
export class CheckersSettingsStore extends StateStoreService<CheckersSettingsState> {
  public constructor() {
    super('CHECKERS_GAME', 'SETTINGS', {
      storage: 'local',
      ttlMs: null,
      initialEmit: true,
    });
  }

  public override initialState(): CheckersSettingsState {
    return {
      mode: 'ai',
      difficulty: 'medium',
      playerWins: 0,
      opponentWins: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
    };
  }
}
