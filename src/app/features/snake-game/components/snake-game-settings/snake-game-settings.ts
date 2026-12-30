import { Component, inject } from '@angular/core';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-snake-game-settings',
  imports: [RssI18nTranslatePipe],
  templateUrl: './snake-game-settings.html',
  styleUrl: './snake-game-settings.scss',
})
export class SnakeGameSettings {
  protected readonly game = inject(SnakeGameEngineService);
}
