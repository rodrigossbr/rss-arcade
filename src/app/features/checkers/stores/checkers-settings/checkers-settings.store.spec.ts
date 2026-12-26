import { TestBed } from '@angular/core/testing';
import { CheckersSettingsStore } from './checkers-settings.store';

describe('CheckersSettingsStore', () => {
  let store: CheckersSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(CheckersSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should provide default initial state', () => {
    expect(store.state()).toEqual({
      mode: 'ai',
      difficulty: 'medium',
      playerWins: 0,
      opponentWins: 0,
      draws: 0,
      currentStreak: 0,
      bestStreak: 0,
    });
  });

  it('should persist partial state updates', () => {
    store.updatePartialState({
      mode: 'pvp',
      difficulty: 'hard',
      playerWins: 3,
      currentStreak: 2,
      bestStreak: 2,
    });

    expect(store.state().mode).toBe('pvp');
    expect(store.state().difficulty).toBe('hard');
    expect(store.state().playerWins).toBe(3);
    expect(store.state().bestStreak).toBe(2);
  });
});
