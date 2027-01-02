import { TestBed } from '@angular/core/testing';
import { ArcadeMusicSettingsStore } from './arcade-music-settings.store';

describe('ArcadeMusicSettingsStore', () => {
  let store: ArcadeMusicSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(ArcadeMusicSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should default to enabled true and persist toggles', () => {
    expect(store.state().enabled).toBe(true);
    store.updatePartialState({ enabled: false });
    expect(store.state().enabled).toBe(false);
  });
});
