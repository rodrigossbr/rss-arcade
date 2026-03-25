import { computed, inject, Injectable, OnDestroy, signal } from '@angular/core';
import { Direction, GameStatus, Point } from '@core/models';
import { SnakeGameSettingsStore } from '../../stores/snake-game-settings-store/snake-game-settings-store';
import { SnakeGameAudioService } from '../audio/snake-game-audio.service';

@Injectable({
  providedIn: 'root',
})
export class SnakeGameEngineService implements OnDestroy {
  private readonly gameSettingsStore = inject(SnakeGameSettingsStore);
  private readonly audio = inject(SnakeGameAudioService);

  public readonly BOARD_SIZE = 30;
  public readonly INITIAL_SPEED = 150;
  public readonly INITIAL_SNAKE: readonly Point[] = [{ x: 10, y: 10 }];

  public readonly snake = signal<Point[]>([...this.INITIAL_SNAKE]);
  public readonly food = signal<Point>({ x: 5, y: 5 });
  public readonly direction = signal<Direction>('RIGHT');
  public readonly status = signal<GameStatus>('IDLE');
  public readonly score = computed(() => (this.snake().length - 1) * 10);
  public readonly isGameOver = computed(() => this.status() === 'GAME_OVER');
  public readonly isPaused = computed(() => this.status() === 'PAUSED');
  public readonly isWon = computed(() => this.status() === 'WON');
  public readonly highScore = computed(() => this.gameSettingsStore.state().highScore);
  public readonly hasWallCollision = computed(() => this.gameSettingsStore.state().wallCollision);

  private gameLoopId: ReturnType<typeof setInterval> | null = null;
  private nextDirection: Direction = 'RIGHT';
  private moveControl = true;

  public constructor() {
    this.resetGame();
  }

  public ngOnDestroy(): void {
    this.stopGameLoop();
  }

  public startGame(): void {
    if (this.status() === 'PLAYING') {
      return;
    }

    if (this.status() === 'GAME_OVER' || this.status() === 'WON') {
      this.resetGame();
    }

    this.status.set('PLAYING');
    this.gameLoopId = setInterval(() => this.gameTick(), this.INITIAL_SPEED);
  }

  public pauseGame(): void {
    if (this.status() === 'PLAYING') {
      this.status.set('PAUSED');
      this.stopGameLoop();
    } else if (this.status() === 'PAUSED') {
      this.startGame();
    }
  }

  public stopGame(): void {
    this.stopGameLoop();
    this.status.set('IDLE');
    this.audio.stop();
  }

  public toggleWallCollision(): void {
    if (this.status() === 'IDLE' || this.status() === 'GAME_OVER' || this.status() === 'WON') {
      const current = this.gameSettingsStore.getState().wallCollision;
      this.gameSettingsStore.updatePartialState({ wallCollision: !current });
    }
  }

  public changeDirection(newDir: Direction): void {
    if (this.status() !== 'PLAYING') {
      return;
    }

    const currentDir = this.direction();

    const isOpposite =
      (currentDir === 'UP' && newDir === 'DOWN') ||
      (currentDir === 'DOWN' && newDir === 'UP') ||
      (currentDir === 'LEFT' && newDir === 'RIGHT') ||
      (currentDir === 'RIGHT' && newDir === 'LEFT');

    if (!isOpposite) {
      this.nextDirection = newDir;
    }
  }

  public toggleMute(): void {
    this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted;
  }

  private snakeMove(): void {
    if (this.moveControl) {
      this.audio.play('move');
    }
    this.moveControl = !this.moveControl;
  }

  private snakeDie(): void {
    this.audio.play('die');
  }

  private snakeEat(): void {
    this.audio.play('eat');
  }

  private gameTick(): void {
    this.direction.set(this.nextDirection);
    this.snakeMove();
    const head = this.snake()[0];
    const newHead = this.calculateNewHead(head, this.direction());

    if (this.checkCollision(newHead)) {
      this.snakeDie();
      this.finishGame('GAME_OVER');
      return;
    }

    const newSnake = [newHead, ...this.snake()];

    if (this.isEatingFood(newHead)) {
      this.snakeEat();
      this.snake.set(newSnake);
      if (!this.spawnFood(newSnake)) {
        this.finishGame('WON');
      }
      return;
    }

    newSnake.pop();
    this.snake.set(newSnake);
  }

  private finishGame(finalStatus: 'GAME_OVER' | 'WON'): void {
    this.stopGameLoop();
    this.status.set(finalStatus);

    const currentScore = this.score();
    const currentRecord = this.gameSettingsStore.getState().highScore;

    if (currentScore > currentRecord) {
      this.gameSettingsStore.updatePartialState({ highScore: currentScore });
    }
  }

  private stopGameLoop(): void {
    if (this.gameLoopId !== null) {
      clearInterval(this.gameLoopId);
      this.gameLoopId = null;
    }
  }

  private resetGame(): void {
    this.stopGameLoop();
    const initialSnake = this.INITIAL_SNAKE.map((segment) => ({ ...segment }));
    this.snake.set(initialSnake);
    this.direction.set('RIGHT');
    this.nextDirection = 'RIGHT';
    this.status.set('IDLE');
    this.spawnFood(initialSnake);
  }

  private calculateNewHead(head: Point, dir: Direction): Point {
    const move = { ...head };

    switch (dir) {
      case 'UP':
        move.y--;
        break;
      case 'DOWN':
        move.y++;
        break;
      case 'LEFT':
        move.x--;
        break;
      case 'RIGHT':
        move.x++;
        break;
    }

    if (!this.hasWallCollision()) {
      if (move.x < 0) move.x = this.BOARD_SIZE - 1;
      else if (move.x >= this.BOARD_SIZE) move.x = 0;

      if (move.y < 0) move.y = this.BOARD_SIZE - 1;
      else if (move.y >= this.BOARD_SIZE) move.y = 0;
    }

    return move;
  }

  private checkCollision(pt: Point): boolean {
    if (pt.x < 0 || pt.x >= this.BOARD_SIZE || pt.y < 0 || pt.y >= this.BOARD_SIZE) {
      return true;
    }

    const snakeBody = this.snake();
    for (let i = 0; i < snakeBody.length - 1; i++) {
      if (pt.x === snakeBody[i].x && pt.y === snakeBody[i].y) {
        return true;
      }
    }

    return false;
  }

  private isEatingFood(head: Point): boolean {
    return head.x === this.food().x && head.y === this.food().y;
  }

  private spawnFood(currentSnake: Point[]): boolean {
    const occupied = new Set(currentSnake.map((segment) => `${segment.x},${segment.y}`));
    const freeCells: Point[] = [];

    for (let y = 0; y < this.BOARD_SIZE; y++) {
      for (let x = 0; x < this.BOARD_SIZE; x++) {
        if (!occupied.has(`${x},${y}`)) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length === 0) {
      return false;
    }

    const selected = freeCells[Math.floor(Math.random() * freeCells.length)];
    this.food.set(selected);
    return true;
  }
}
