import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { CaveRescueState } from '../models/cave-rescue-state.model';

@Injectable({
  providedIn: 'root',
})
export class CaveRescueSettingsStore extends StateStoreService<CaveRescueState> {
  public constructor() {
    super('CAVE_RESCUE', 'PROGRESS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): CaveRescueState {
    return {
      highScore: 0,
      maxUnlockedStage: 1,
      difficulty: 'medium',
    };
  }
}
