import { Component, effect, inject, OnDestroy } from '@angular/core';
import { ArcadeBackButton, ArcadeGamepadEvent, ArcadeTouchGamepad } from '@app/shared';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { SnakeGameControlsHint } from '@feature/snake-game/components/snake-game-controls-hint/snake-game-controls-hint';
import { SnakeGameHud } from '@feature/snake-game/components/snake-game-hud/snake-game-hud';
import { SnakeGridBoard } from '@feature/snake-game/components/snake-grid-board/snake-grid-board';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';
import { SnakeGameEngineService } from '../../services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-board',
  imports: [
    ArcadeBackButton,
    ArcadeTouchGamepad,
    SnakeGameHud,
    SnakeGameControlsHint,
    SnakeGridBoard,
    RssI18nTranslatePipe,
    RssMediaIfDirective,
  ],
  templateUrl: './snake-game-board.html',
  styleUrl: './snake-game-board.scss',
  host: {
    '(window:keydown)': 'handleKeyboardEvent($event)',
  },
})
export class SnakeGameBoard implements OnDestroy {
  private static readonly SWIPE_THRESHOLD_PX = 24;

  protected readonly game = inject(SnakeGameEngineService);
  private readonly music = inject(ArcadeMusicService);
  private swipeStart: { readonly x: number; readonly y: number } | null = null;

  public constructor() {
    effect(() => {
      if (this.game.status() === 'PLAYING') {
        this.music.play('snake', 1);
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

  protected onGamepadControl(event: ArcadeGamepadEvent): void {
    if (!event.pressed) {
      return;
    }
    switch (event.action) {
      case 'up':
        this.game.changeDirection('UP');
        break;
      case 'down':
        this.game.changeDirection('DOWN');
        break;
      case 'left':
        this.game.changeDirection('LEFT');
        break;
      case 'right':
        this.game.changeDirection('RIGHT');
        break;
    }
  }

  protected onBoardPointerDown(event: PointerEvent): void {
    this.swipeStart = { x: event.clientX, y: event.clientY };
  }

  protected onBoardPointerUp(event: PointerEvent): void {
    if (!this.swipeStart) {
      return;
    }
    const dx = event.clientX - this.swipeStart.x;
    const dy = event.clientY - this.swipeStart.y;
    this.swipeStart = null;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < SnakeGameBoard.SWIPE_THRESHOLD_PX) {
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      this.game.changeDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      this.game.changeDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  }

  protected stopGame(): void {
    this.game.stopGame();
  }
}
