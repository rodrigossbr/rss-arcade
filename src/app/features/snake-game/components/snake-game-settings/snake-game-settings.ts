import { Component, inject } from '@angular/core';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-settings',
  imports: [],
  templateUrl: './snake-game-settings.html',
  styleUrl: './snake-game-settings.scss',
})
export class SnakeGameSettings {
  protected readonly game = inject(SnakeGameEngineService);
}
