import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SnakeGameScreenOverlay } from '@feature/snake-game/components/snake-game-screen-overlay/snake-game-screen-overlay';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-grid-board',
  imports: [SnakeGameScreenOverlay, NgClass],
  templateUrl: './snake-grid-board.html',
  styleUrl: './snake-grid-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnakeGridBoard {
  protected readonly game = inject(SnakeGameEngineService);

  protected readonly rows = Array.from({ length: this.game.BOARD_SIZE }, (_, i) => i);
  protected readonly cols = Array.from({ length: this.game.BOARD_SIZE }, (_, i) => i);
  protected readonly gridStyle = `repeat(${this.game.BOARD_SIZE}, 1fr)`;

  private readonly snakeCells = computed(() => {
    const cells = new Set<string>();
    for (const segment of this.game.snake()) {
      cells.add(`${segment.x},${segment.y}`);
    }
    return cells;
  });

  protected isSnake(x: number, y: number): boolean {
    return this.snakeCells().has(`${x},${y}`);
  }

  protected isSnakeHead(x: number, y: number): boolean {
    const head = this.game.snake()[0];
    return head !== undefined && head.x === x && head.y === y;
  }

  protected isFood(x: number, y: number): boolean {
    const f = this.game.food();
    return f.x === x && f.y === y;
  }
}
