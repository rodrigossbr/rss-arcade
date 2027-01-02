import { Component, effect, inject, OnDestroy } from '@angular/core';
import { ArcadeBackButton } from '@app/shared';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { CheckersControlsHint } from '../../components/checkers-controls-hint/checkers-controls-hint';
import { CheckersGridBoard } from '../../components/checkers-grid-board/checkers-grid-board';
import { CheckersHud } from '../../components/checkers-hud/checkers-hud';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';

@Component({
  selector: 'app-checkers-board',
  imports: [ArcadeBackButton, CheckersHud, CheckersGridBoard, CheckersControlsHint],
  templateUrl: './checkers-board.html',
  styleUrl: './checkers-board.scss',
  host: {
    '(window:keydown)': 'handleKeyboardEvent($event)',
  },
})
export class CheckersBoard implements OnDestroy {
  protected readonly game = inject(CheckersEngineService);
  private readonly music = inject(ArcadeMusicService);

  public constructor() {
    effect(() => {
      if (this.game.status() === 'PLAYING') {
        this.music.play('checkers', 1);
      } else {
        this.music.stop();
      }
    });
  }

  public ngOnDestroy(): void {
    this.music.stop();
    this.game.stopGame();
  }

  protected handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.game.clearSelection();
      return;
    }

    if (event.key === 'z' || event.key === 'Z') {
      this.game.undoMove();
    }
  }

  protected stopGame(): void {
    this.game.stopGame();
  }
}
