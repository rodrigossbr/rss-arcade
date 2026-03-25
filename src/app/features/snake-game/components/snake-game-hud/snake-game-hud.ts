import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-hud',
  imports: [],
  templateUrl: './snake-game-hud.html',
  styleUrl: './snake-game-hud.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnakeGameHud {
  protected readonly game = inject(SnakeGameEngineService);
}
