import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { RiverStrikeState } from '../models/river-strike-state.model';

@Injectable({
  providedIn: 'root',
})
export class RiverStrikeSettingsStore extends StateStoreService<RiverStrikeState> {
  public constructor() {
    super('RIVER_STRIKE', 'PROGRESS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): RiverStrikeState {
    return {
      highScore: 0,
      maxUnlockedStage: 1,
      difficulty: 'medium',
    };
  }
}
