import { Component } from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-snake-game-controls-hint',
  imports: [RssI18nTranslatePipe],
  templateUrl: './snake-game-controls-hint.html',
  styleUrl: './snake-game-controls-hint.scss',
})
export class SnakeGameControlsHint {}
