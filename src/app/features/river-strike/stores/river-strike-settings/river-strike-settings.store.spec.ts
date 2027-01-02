import { TestBed } from '@angular/core/testing';
import { RiverStrikeSettingsStore } from './river-strike-settings.store';

describe('RiverStrikeSettingsStore', () => {
  let store: RiverStrikeSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(RiverStrikeSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with defaults and persist highScore, stage, and difficulty updates', () => {
    expect(store.state().highScore).toBe(0);
    expect(store.state().maxUnlockedStage).toBe(1);
    expect(store.state().difficulty).toBe('medium');

    store.updatePartialState({ highScore: 1500, maxUnlockedStage: 4, difficulty: 'hard' });
    expect(store.state().highScore).toBe(1500);
    expect(store.state().maxUnlockedStage).toBe(4);
    expect(store.state().difficulty).toBe('hard');
  });
});
