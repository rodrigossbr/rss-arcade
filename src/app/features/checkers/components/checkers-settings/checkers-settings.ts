import { Component, computed, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { AiDifficulty, GameMode } from '../../models/checkers.model';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

interface DifficultyOption {
  readonly value: AiDifficulty;
  readonly label: string;
}

@Component({
  selector: 'app-checkers-settings',
  imports: [],
  templateUrl: './checkers-settings.html',
  styleUrl: './checkers-settings.scss',
})
export class CheckersSettings {
  protected readonly game = inject(CheckersEngineService);
  protected readonly i18n = inject(I18nService);

  protected readonly difficulties = computed<readonly DifficultyOption[]>(() => {
    const c = this.i18n.t().checkers;
    return [
      { value: 'easy', label: c.easy },
      { value: 'medium', label: c.medium },
      { value: 'hard', label: c.hard },
    ];
  });

  protected selectMode(mode: GameMode): void {
    this.game.setMode(mode);
  }

  protected selectDifficulty(difficulty: AiDifficulty): void {
    this.game.setDifficulty(difficulty);
  }
}
