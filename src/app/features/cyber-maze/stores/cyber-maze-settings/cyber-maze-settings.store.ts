import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { CyberMazeState } from '../../models/cyber-maze-state.model';

@Injectable({
  providedIn: 'root',
})
export class CyberMazeSettingsStore extends StateStoreService<CyberMazeState> {
  public constructor() {
    super('CYBER_MAZE', 'PROGRESS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): CyberMazeState {
    return {
      highScore: 0,
      maxUnlockedStage: 1,
      difficulty: 'medium',
    };
  }
}
