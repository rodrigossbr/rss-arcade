import { TestBed } from '@angular/core/testing';
import { TurboHorizonSettingsStore } from './turbo-horizon-settings.store';

describe('TurboHorizonSettingsStore', () => {
  let store: TurboHorizonSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(TurboHorizonSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with defaults and persist updates', () => {
    expect(store.state().highScore).toBe(0);
    expect(store.state().maxUnlockedStage).toBe(1);
    expect(store.state().difficulty).toBe('medium');

    store.updatePartialState({ highScore: 3200, maxUnlockedStage: 4, difficulty: 'hard' });
    expect(store.state().highScore).toBe(3200);
    expect(store.state().maxUnlockedStage).toBe(4);
    expect(store.state().difficulty).toBe('hard');
  });
});
