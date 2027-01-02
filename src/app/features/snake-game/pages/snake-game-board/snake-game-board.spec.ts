import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SnakeGameEngineService } from '../../services/snake-game-engine/snake-game-engine.service';
import { SnakeGameBoard } from './snake-game-board';

describe('SnakeGameBoard', () => {
  let component: SnakeGameBoard;
  let fixture: ComponentFixture<SnakeGameBoard>;
  let engine: SnakeGameEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnakeGameBoard],
      providers: [provideRouter([])],
    }).compileComponents();

    engine = TestBed.inject(SnakeGameEngineService);
    fixture = TestBed.createComponent(SnakeGameBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should forward keyboard controls to engine and stop game on destroy', () => {
    const changeDirSpy = vi.spyOn(engine, 'changeDirection');
    const pauseSpy = vi.spyOn(engine, 'pauseGame');

    engine.startGame();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));

    expect(changeDirSpy).toHaveBeenCalledWith('UP');
    expect(changeDirSpy).toHaveBeenCalledWith('DOWN');
    expect(changeDirSpy).toHaveBeenCalledWith('LEFT');
    expect(changeDirSpy).toHaveBeenCalledWith('RIGHT');
    expect(pauseSpy).toHaveBeenCalledTimes(1);

    fixture.destroy();
    expect(engine.status()).toBe('IDLE');
  });

  it('should translate swipe gestures and virtual gamepad controls into direction changes', () => {
    const changeDirSpy = vi.spyOn(engine, 'changeDirection');
    engine.startGame();

    const zone = (fixture.nativeElement as HTMLElement).querySelector('.board-swipe-zone');
    const down = new Event('pointerdown', { cancelable: true }) as PointerEvent;
    Object.defineProperty(down, 'clientX', { value: 100 });
    Object.defineProperty(down, 'clientY', { value: 100 });
    zone?.dispatchEvent(down);

    const up = new Event('pointerup', { cancelable: true }) as PointerEvent;
    Object.defineProperty(up, 'clientX', { value: 160 });
    Object.defineProperty(up, 'clientY', { value: 105 });
    zone?.dispatchEvent(up);

    expect(changeDirSpy).toHaveBeenCalledWith('RIGHT');
  });
});
