import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { AudioSettingsState } from '../../models/audio-settings-state.model';

@Injectable({
  providedIn: 'root',
})
export class AudioSettingsStore extends StateStoreService<AudioSettingsState> {
  public constructor() {
    super('rss-arcade', 'audio-settings', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): AudioSettingsState {
    return {
      isMuted: false,
    };
  }
}
