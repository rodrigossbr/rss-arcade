import { TestBed } from '@angular/core/testing';
import { SnakeGameSettingsStore } from './snake-game-settings-store';

describe('SnakeGameSettingsStore', () => {
  let store: SnakeGameSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(SnakeGameSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should provide default state and update values', () => {
    expect(store.state()).toEqual({ highScore: 0, wallCollision: false });

    store.updatePartialState({ highScore: 120, wallCollision: true });
    expect(store.state()).toEqual({ highScore: 120, wallCollision: true });
  });
});
