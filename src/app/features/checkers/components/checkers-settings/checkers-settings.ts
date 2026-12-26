import { Component, inject } from '@angular/core';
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

  protected readonly difficulties: readonly DifficultyOption[] = [
    { value: 'easy', label: 'Fácil' },
    { value: 'medium', label: 'Médio' },
    { value: 'hard', label: 'Difícil' },
  ];

  protected selectMode(mode: GameMode): void {
    this.game.setMode(mode);
  }

  protected selectDifficulty(difficulty: AiDifficulty): void {
    this.game.setDifficulty(difficulty);
  }
}
