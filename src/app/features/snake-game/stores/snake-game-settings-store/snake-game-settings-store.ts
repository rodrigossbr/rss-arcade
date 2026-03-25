import { Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { SnakeGameState } from '../models/snake-game-state.model';

@Injectable({
  providedIn: 'root',
})
export class SnakeGameSettingsStore extends StateStoreService<SnakeGameState> {
  public constructor() {
    super('SNAKE_GAME', 'HIGH_SCORE', {
      storage: 'local',
      ttlMs: null,
      initialEmit: true,
    });
  }

  public override initialState(): SnakeGameState {
    return {
      highScore: 0,
      wallCollision: false,
    };
  }
}
