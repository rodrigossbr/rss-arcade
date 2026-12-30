import { Component, computed, ElementRef, inject, ViewChild } from '@angular/core';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersSettings } from '../checkers-settings/checkers-settings';

@Component({
  selector: 'app-checkers-overlay',
  imports: [CheckersSettings, RssI18nTranslatePipe],
  templateUrl: './checkers-overlay.html',
  styleUrl: './checkers-overlay.scss',
})
export class CheckersOverlay {
  protected readonly game = inject(CheckersEngineService);
  private readonly i18n = inject(RssI18nTranslateService);

  protected readonly resultTitle = computed(() => {
    const winner = this.game.winner();
    if (winner === 'draw') {
      return this.i18n.t('checkers.drawTitle');
    }
    if (this.game.mode() === 'ai') {
      return this.i18n.t(winner === 'player' ? 'checkers.youWinTitle' : 'checkers.aiWinsTitle');
    }
    return this.i18n.t(winner === 'player' ? 'checkers.lightWinsTitle' : 'checkers.darkWinsTitle');
  });

  protected readonly resultSubtitle = computed(() => {
    const winner = this.game.winner();
    if (winner === 'draw') {
      return this.i18n.t('checkers.drawSubtitle');
    }
    return `${this.i18n.t('checkers.capturesPrefix')}: ${this.game.capturedByPlayer()} × ${this.game.capturedByOpponent()}`;
  });

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
