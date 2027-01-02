import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { TurboHorizonState } from '../models/turbo-horizon-state.model';

@Injectable({
  providedIn: 'root',
})
export class TurboHorizonSettingsStore extends StateStoreService<TurboHorizonState> {
  public constructor() {
    super('TURBO_HORIZON', 'PROGRESS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): TurboHorizonState {
    return {
      highScore: 0,
      maxUnlockedStage: 1,
      difficulty: 'medium',
    };
  }
}
