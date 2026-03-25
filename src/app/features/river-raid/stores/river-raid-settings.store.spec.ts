import { TestBed } from '@angular/core/testing';
import { RiverRaidSettingsStore } from './river-raid-settings.store';

describe('RiverRaidSettingsStore', () => {
  let store: RiverRaidSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(RiverRaidSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with highScore 0 and persist updates', () => {
    expect(store.state().highScore).toBe(0);

    store.updatePartialState({ highScore: 500 });
    expect(store.state().highScore).toBe(500);
  });
});
