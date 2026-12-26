import { Component, computed, ElementRef, inject, ViewChild } from '@angular/core';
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

  protected readonly resultTitle = computed(() => {
    const winner = this.game.winner();
    if (winner === 'draw') {
      return 'EMPATE!';
    }
    if (this.game.mode() === 'ai') {
      return winner === 'player' ? 'VOCÊ VENCEU!' : 'IA VENCEU!';
    }
    return winner === 'player' ? 'CLARAS VENCERAM!' : 'ESCURAS VENCERAM!';
  });

  protected readonly resultSubtitle = computed(() => {
    const winner = this.game.winner();
    if (winner === 'draw') {
      return '40 lances sem captura ou avanço de pedra';
    }
    return `Capturas: ${this.game.capturedByPlayer()} × ${this.game.capturedByOpponent()}`;
  });

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
