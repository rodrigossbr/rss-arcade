import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { JunglePitProgressState } from '../models/jungle-pit-state.model';

@Injectable({
  providedIn: 'root',
})
export class JunglePitSettingsStore extends StateStoreService<JunglePitProgressState> {
  public constructor() {
    super('JUNGLE_PIT', 'PROGRESS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): JunglePitProgressState {
    return {
      highScore: 0,
      maxUnlockedStage: 1,
      bestRelics: 0,
      difficulty: 'medium',
    };
  }
}
