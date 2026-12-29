import { Component, computed, ElementRef, inject, ViewChild } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersSettings } from '../checkers-settings/checkers-settings';

@Component({
  selector: 'app-checkers-overlay',
  imports: [CheckersSettings],
  templateUrl: './checkers-overlay.html',
  styleUrl: './checkers-overlay.scss',
})
export class CheckersOverlay {
  protected readonly game = inject(CheckersEngineService);
  protected readonly i18n = inject(I18nService);

  protected readonly resultTitle = computed(() => {
    const c = this.i18n.t().checkers;
    const winner = this.game.winner();
    if (winner === 'draw') {
      return c.drawTitle;
    }
    if (this.game.mode() === 'ai') {
      return winner === 'player' ? c.youWinTitle : c.aiWinsTitle;
    }
    return winner === 'player' ? c.lightWinsTitle : c.darkWinsTitle;
  });

  protected readonly resultSubtitle = computed(() => {
    const c = this.i18n.t().checkers;
    const winner = this.game.winner();
    if (winner === 'draw') {
      return c.drawSubtitle;
    }
    return `${c.capturesPrefix}: ${this.game.capturedByPlayer()} × ${this.game.capturedByOpponent()}`;
  });

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
