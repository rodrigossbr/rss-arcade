import { Component, computed, inject } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { AiDifficulty, GameMode } from '../../models/checkers.model';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

interface DifficultyOption {
  readonly value: AiDifficulty;
  readonly label: string;
}

@Component({
  selector: 'app-checkers-settings',
  imports: [RssI18nTranslatePipe],
  templateUrl: './checkers-settings.html',
  styleUrl: './checkers-settings.scss',
})
export class CheckersSettings {
  protected readonly game = inject(CheckersEngineService);
  private readonly i18n = inject(RssI18nTranslateService);

  protected readonly difficulties = computed<readonly DifficultyOption[]>(() => [
    { value: 'easy', label: this.i18n.t('checkers.easy') },
    { value: 'medium', label: this.i18n.t('checkers.medium') },
    { value: 'hard', label: this.i18n.t('checkers.hard') },
  ]);

  protected selectMode(mode: GameMode): void {
    this.game.setMode(mode);
  }

  protected selectDifficulty(difficulty: AiDifficulty): void {
    this.game.setDifficulty(difficulty);
  }
}
