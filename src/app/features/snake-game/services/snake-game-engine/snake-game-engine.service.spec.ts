import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { SnakeGameEngineService } from './snake-game-engine.service';

describe('SnakeGameEngineService', () => {
  let service: SnakeGameEngineService;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(SnakeGameEngineService);
  });

  afterEach(() => {
    service.stopGame();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should initialize in IDLE state with default snake and food off-snake', () => {
    expect(service.status()).toBe('IDLE');
    expect(service.score()).toBe(0);
    expect(service.snake().length).toBe(1);
    const head = service.snake()[0];
    expect(service.food()).not.toEqual(head);
  });

  it('should move snake, prevent 180-degree reversal, pause, resume and stop', () => {
    service.startGame();
    expect(service.status()).toBe('PLAYING');

    // Direção inicial RIGHT -> tentar LEFT deve ser ignorado
    service.changeDirection('LEFT');
    vi.advanceTimersByTime(service.INITIAL_SPEED);
    expect(service.snake()[0]).toEqual({ x: 11, y: 10 });

    // Mudar para DOWN deve funcionar
    service.changeDirection('DOWN');
    vi.advanceTimersByTime(service.INITIAL_SPEED);
    expect(service.snake()[0]).toEqual({ x: 11, y: 11 });

    // Pausar e retomar
    service.pauseGame();
    expect(service.status()).toBe('PAUSED');
    expect(service.isPaused()).toBe(true);
    const pausedSnake = service.snake();
    vi.advanceTimersByTime(service.INITIAL_SPEED * 3);
    expect(service.snake()).toEqual(pausedSnake);

    service.pauseGame();
    expect(service.status()).toBe('PLAYING');

    service.stopGame();
    expect(service.status()).toBe('IDLE');
  });

  it('should reset the game state when stopped', () => {
    service.snake.set([
      { x: 12, y: 10 },
      { x: 11, y: 10 },
    ]);
    service.direction.set('DOWN');
    service.startGame();

    service.stopGame();

    expect(service.status()).toBe('IDLE');
    expect(service.snake()).toEqual(service.INITIAL_SNAKE);
    expect(service.direction()).toBe('RIGHT');
    expect(service.score()).toBe(0);
  });

  it('should stop and reset the game when destroyed', () => {
    service.snake.set([
      { x: 12, y: 10 },
      { x: 11, y: 10 },
    ]);
    service.startGame();

    service.ngOnDestroy();

    expect(service.status()).toBe('IDLE');
    expect(service.snake()).toEqual(service.INITIAL_SNAKE);
    expect(service.score()).toBe(0);
  });

  it('should grow snake, increase score, and update high score on game over with wall collision', () => {
    service.toggleWallCollision();
    expect(service.hasWallCollision()).toBe(true);

    service.startGame();
    // Coloca comida exatamente à frente da cabeça (11, 10)
    service.food.set({ x: 11, y: 10 });
    vi.advanceTimersByTime(service.INITIAL_SPEED);

    expect(service.snake().length).toBe(2);
    expect(service.score()).toBe(10);

    // Move até bater na parede direita (x >= 30)
    vi.advanceTimersByTime(service.INITIAL_SPEED * 25);
    expect(service.status()).toBe('GAME_OVER');
    expect(service.isGameOver()).toBe(true);
    expect(service.highScore()).toBe(10);
  });

  it('should wrap around edges when wall collision is disabled', () => {
    expect(service.hasWallCollision()).toBe(false);
    service.snake.set([{ x: service.BOARD_SIZE - 1, y: 10 }]);
    service.food.set({ x: 5, y: 5 });

    service.startGame();
    vi.advanceTimersByTime(service.INITIAL_SPEED);

    expect(service.status()).toBe('PLAYING');
    expect(service.snake()[0]).toEqual({ x: 0, y: 10 });
  });

  it('should transition to WON without hanging when board becomes completely full', () => {
    const almostFullSnake = [];
    for (let y = 0; y < service.BOARD_SIZE; y++) {
      for (let x = 0; x < service.BOARD_SIZE; x++) {
        if (!(x === 1 && y === 0)) {
          almostFullSnake.push({ x, y });
        }
      }
    }
    // Cabeça em (0, 0) movendo para RIGHT em direção à última célula livre (1, 0)
    service.snake.set(almostFullSnake);
    service.food.set({ x: 1, y: 0 });

    service.startGame();
    vi.advanceTimersByTime(service.INITIAL_SPEED);

    expect(service.status()).toBe('WON');
    expect(service.isWon()).toBe(true);
    expect(service.highScore()).toBe((service.BOARD_SIZE * service.BOARD_SIZE - 1) * 10);
  });

  it('should toggle mute through AudioService', () => {
    expect(service.isMuted()).toBe(false);
    service.toggleMute();
    expect(service.isMuted()).toBe(true);
  });
});
