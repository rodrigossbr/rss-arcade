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
});
