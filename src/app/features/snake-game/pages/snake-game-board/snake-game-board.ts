import { ChangeDetectionStrategy, Component, inject, OnDestroy } from '@angular/core';
import { ArcadeBackButton } from '@app/shared';
import { SnakeGameControlsHint } from '@feature/snake-game/components/snake-game-controls-hint/snake-game-controls-hint';
import { SnakeGameHud } from '@feature/snake-game/components/snake-game-hud/snake-game-hud';
import { SnakeGridBoard } from '@feature/snake-game/components/snake-grid-board/snake-grid-board';
import { SnakeGameEngineService } from '../../services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-board',
  imports: [ArcadeBackButton, SnakeGameHud, SnakeGameControlsHint, SnakeGridBoard],
  templateUrl: './snake-game-board.html',
  styleUrl: './snake-game-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'handleKeyboardEvent($event)',
  },
})
export class SnakeGameBoard implements OnDestroy {
  protected readonly game = inject(SnakeGameEngineService);

  public ngOnDestroy(): void {
    this.game.stopGame();
  }

  protected handleKeyboardEvent(event: KeyboardEvent): void {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }

    switch (event.key) {
      case 'ArrowUp':
        this.game.changeDirection('UP');
        break;
      case 'ArrowDown':
        this.game.changeDirection('DOWN');
        break;
      case 'ArrowLeft':
        this.game.changeDirection('LEFT');
        break;
      case 'ArrowRight':
        this.game.changeDirection('RIGHT');
        break;
      case ' ':
        this.game.pauseGame();
        break;
    }
  }

  protected stopGame(): void {
    this.game.stopGame();
  }
}
