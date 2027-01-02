import { TestBed } from '@angular/core/testing';
import { CyberMazeSettingsStore } from './cyber-maze-settings.store';

describe('CyberMazeSettingsStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should provide default state and persist partial updates', () => {
    const store = TestBed.inject(CyberMazeSettingsStore);
    expect(store.state()).toEqual({
      highScore: 0,
      maxUnlockedStage: 1,
      difficulty: 'medium',
    });

    store.updatePartialState({ highScore: 2400, maxUnlockedStage: 4, difficulty: 'hard' });
    expect(store.state()).toEqual({
      highScore: 2400,
      maxUnlockedStage: 4,
      difficulty: 'hard',
    });
  });
});
