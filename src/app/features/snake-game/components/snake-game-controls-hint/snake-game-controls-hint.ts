import { Component, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';

@Component({
  selector: 'app-snake-game-controls-hint',
  imports: [],
  templateUrl: './snake-game-controls-hint.html',
  styleUrl: './snake-game-controls-hint.scss',
})
export class SnakeGameControlsHint {
  protected readonly i18n = inject(I18nService);
}
