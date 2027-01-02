import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { ArcadeMusicSettingsState } from '../models/music-settings-state.model';

@Injectable({
  providedIn: 'root',
})
export class ArcadeMusicSettingsStore extends StateStoreService<ArcadeMusicSettingsState> {
  public constructor() {
    super('ARCADE_MUSIC', 'SETTINGS', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): ArcadeMusicSettingsState {
    return {
      enabled: true,
    };
  }
}
