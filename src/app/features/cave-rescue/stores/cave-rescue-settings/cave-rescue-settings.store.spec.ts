import { TestBed } from '@angular/core/testing';
import { CaveRescueSettingsStore } from './cave-rescue-settings.store';

describe('CaveRescueSettingsStore', () => {
  let store: CaveRescueSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(CaveRescueSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with defaults and persist updates', () => {
    expect(store.state().highScore).toBe(0);
    expect(store.state().maxUnlockedStage).toBe(1);
    expect(store.state().difficulty).toBe('medium');

    store.updatePartialState({ highScore: 2400, maxUnlockedStage: 5, difficulty: 'hard' });
    expect(store.state().highScore).toBe(2400);
    expect(store.state().maxUnlockedStage).toBe(5);
    expect(store.state().difficulty).toBe('hard');
  });
});
