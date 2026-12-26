import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BOARD_SIZE, Board, BoardCell } from '../../models/checkers.model';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersGridBoard } from './checkers-grid-board';

function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null as BoardCell),
  );
}

describe('CheckersGridBoard', () => {
  let fixture: ComponentFixture<CheckersGridBoard>;
  let engine: CheckersEngineService;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [CheckersGridBoard],
    }).compileComponents();

    engine = TestBed.inject(CheckersEngineService);
    fixture = TestBed.createComponent(CheckersGridBoard);
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.ngOnDestroy();
    localStorage.clear();
  });

  it('should render 64 squares and allow selecting and moving pieces', async () => {
    engine.setMode('pvp');
    engine.startGame();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const squares = Array.from(el.querySelectorAll<HTMLButtonElement>('button.square'));
    expect(squares).toHaveLength(64);

    // Casa (5, 0) = índice 40 (escura com peça clara)
    squares[40].click();
    await fixture.whenStable();
    expect(squares[40].classList.contains('selected')).toBe(true);
    expect(squares[40].getAttribute('aria-label')).toContain('selecionada');

    // Destino válido (4, 1) = índice 33
    expect(squares[33].classList.contains('valid-target')).toBe(true);
    expect(squares[33].getAttribute('aria-label')).toContain('destino válido');

    squares[33].click();
    await fixture.whenStable();
    expect(squares[33].classList.contains('last-move')).toBe(true);
    expect(squares[40].classList.contains('last-move')).toBe(true);
  });

  it('should display king crown and capture target indicators with accessible labels', async () => {
    engine.setMode('pvp');
    engine.startGame();

    const board = createEmptyBoard();
    board[5][2] = { id: 1, color: 'player', isKing: true };
    board[4][3] = { id: 2, color: 'opponent', isKing: false };
    (engine as unknown as { _board: { set: (b: Board) => void } })._board.set(board);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const squares = Array.from(el.querySelectorAll<HTMLButtonElement>('button.square'));

    // (5, 2) = índice 42 tem uma Dama com captura obrigatória
    expect(squares[42].querySelector('.crown')).not.toBeNull();
    expect(squares[42].querySelector('.must-capture')).not.toBeNull();
    expect(squares[42].getAttribute('aria-label')).toContain('Dama clara');

    // Clicar em casa clara desabilitada não dispara erro
    squares[0].click();

    // Seleciona a dama e verifica destino de captura (3, 4) = índice 28
    squares[42].click();
    await fixture.whenStable();
    expect(squares[28].classList.contains('capture-target')).toBe(true);
    expect(squares[28].getAttribute('aria-label')).toContain('destino de captura');
  });
});
