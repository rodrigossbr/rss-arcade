import { Component, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-hud',
  imports: [],
  templateUrl: './snake-game-hud.html',
  styleUrl: './snake-game-hud.scss',
})
export class SnakeGameHud {
  protected readonly game = inject(SnakeGameEngineService);
  protected readonly i18n = inject(I18nService);
}
