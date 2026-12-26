import { Component, computed, inject } from '@angular/core';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

@Component({
  selector: 'app-checkers-hud',
  imports: [],
  templateUrl: './checkers-hud.html',
  styleUrl: './checkers-hud.scss',
})
export class CheckersHud {
  protected readonly game = inject(CheckersEngineService);

  protected readonly opponentLabel = computed(() =>
    this.game.mode() === 'ai' ? 'IA' : 'JOGADOR 2',
  );

  protected readonly turnLabel = computed(() => {
    if (this.game.status() === 'IDLE') {
      return 'PRONTO';
    }
    if (this.game.status() === 'GAME_OVER') {
      return 'FIM';
    }
    if (this.game.isAiThinking()) {
      return 'IA PENSANDO...';
    }
    if (this.game.currentTurn() === 'player') {
      return this.game.mustCapture() ? 'CAPTURA!' : 'SUA VEZ';
    }
    return this.game.mustCapture() ? 'CAPTURA P2!' : 'VEZ P2';
  });
}
