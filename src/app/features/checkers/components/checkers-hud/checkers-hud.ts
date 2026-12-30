import { Component, computed, inject } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

@Component({
  selector: 'app-checkers-hud',
  imports: [RssI18nTranslatePipe],
  templateUrl: './checkers-hud.html',
  styleUrl: './checkers-hud.scss',
})
export class CheckersHud {
  protected readonly game = inject(CheckersEngineService);
  private readonly i18n = inject(RssI18nTranslateService);

  protected readonly opponentLabel = computed(() =>
    this.i18n.t(this.game.mode() === 'ai' ? 'checkers.ai' : 'checkers.player2'),
  );

  protected readonly turnLabel = computed(() => {
    if (this.game.status() === 'IDLE') {
      return this.i18n.t('checkers.ready');
    }
    if (this.game.status() === 'GAME_OVER') {
      return this.i18n.t('checkers.end');
    }
    if (this.game.isAiThinking()) {
      return this.i18n.t('checkers.aiThinking');
    }
    if (this.game.currentTurn() === 'player') {
      return this.i18n.t(this.game.mustCapture() ? 'checkers.capture' : 'checkers.yourTurn');
    }
    return this.i18n.t(this.game.mustCapture() ? 'checkers.captureP2' : 'checkers.turnP2');
  });
}
