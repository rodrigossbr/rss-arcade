import { Component, computed, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

@Component({
  selector: 'app-checkers-hud',
  imports: [],
  templateUrl: './checkers-hud.html',
  styleUrl: './checkers-hud.scss',
})
export class CheckersHud {
  protected readonly game = inject(CheckersEngineService);
  protected readonly i18n = inject(I18nService);

  protected readonly opponentLabel = computed(() => {
    const c = this.i18n.t().checkers;
    return this.game.mode() === 'ai' ? c.ai : c.player2;
  });

  protected readonly turnLabel = computed(() => {
    const c = this.i18n.t().checkers;
    if (this.game.status() === 'IDLE') {
      return c.ready;
    }
    if (this.game.status() === 'GAME_OVER') {
      return c.end;
    }
    if (this.game.isAiThinking()) {
      return c.aiThinking;
    }
    if (this.game.currentTurn() === 'player') {
      return this.game.mustCapture() ? c.capture : c.yourTurn;
    }
    return this.game.mustCapture() ? c.captureP2 : c.turnP2;
  });
}
