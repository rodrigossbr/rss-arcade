import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { RiverRaidState } from '../models/river-raid-state.model';

@Injectable({
  providedIn: 'root',
})
export class RiverRaidSettingsStore extends StateStoreService<RiverRaidState> {
  public constructor() {
    super('RIVER_RAID', 'HIGH_SCORE', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });
  }

  public override initialState(): RiverRaidState {
    return {
      highScore: 0,
    };
  }
}
