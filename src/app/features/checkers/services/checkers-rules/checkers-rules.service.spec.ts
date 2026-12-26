import { TestBed } from '@angular/core/testing';
import { BOARD_SIZE, Board, BoardCell } from '../../models/checkers.model';
import { CheckersRulesService } from './checkers-rules.service';

function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null as BoardCell),
  );
}

describe('CheckersRulesService', () => {
  let rules: CheckersRulesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    rules = TestBed.inject(CheckersRulesService);
  });

  it('should initialize an 8x8 board with 12 player and 12 opponent pieces on dark squares', () => {
    const board = rules.createInitialBoard();
    const counts = rules.countPieces(board);

    expect(board.length).toBe(8);
    expect(counts).toEqual({
      player: 12,
      opponent: 12,
      playerKings: 0,
      opponentKings: 0,
    });

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] !== null) {
          expect(rules.isPlayableSquare(row, col)).toBe(true);
        }
      }
    }
  });

  it('should generate forward diagonal simple moves for regular pieces', () => {
    const board = createEmptyBoard();
    board[5][2] = { id: 1, color: 'player', isKing: false };
    board[2][3] = { id: 2, color: 'opponent', isKing: false };

    const playerMoves = rules.getLegalTurnMoves(board, 'player');
    const opponentMoves = rules.getLegalTurnMoves(board, 'opponent');

    expect(playerMoves.map((m) => m.to)).toEqual([
      { row: 4, col: 1 },
      { row: 4, col: 3 },
    ]);
    expect(opponentMoves.map((m) => m.to)).toEqual([
      { row: 3, col: 2 },
      { row: 3, col: 4 },
    ]);
  });

  it('should allow backward capture for regular pieces (Brazilian Checkers rule)', () => {
    const board = createEmptyBoard();
    board[3][2] = { id: 1, color: 'player', isKing: false };
    board[4][3] = { id: 2, color: 'opponent', isKing: false };

    const moves = rules.getLegalTurnMoves(board, 'player');
    expect(rules.hasMandatoryCapture(board, 'player')).toBe(true);
    expect(moves).toHaveLength(1);
    expect(moves[0].to).toEqual({ row: 5, col: 4 });
    expect(moves[0].captured).toEqual([{ row: 4, col: 3 }]);
  });

  it('should enforce mandatory capture and majority rule for multi-jump chains', () => {
    const board = createEmptyBoard();
    // Peça A pode capturar apenas 1 peça
    board[5][0] = { id: 1, color: 'player', isKing: false };
    board[4][1] = { id: 2, color: 'opponent', isKing: false };
    // Peça B pode capturar 2 peças em cadeia: (5,4) -> (3,6) -> (1,4)
    board[5][4] = { id: 3, color: 'player', isKing: false };
    board[4][5] = { id: 4, color: 'opponent', isKing: false };
    board[2][5] = { id: 5, color: 'opponent', isKing: false };

    const legalMoves = rules.getLegalTurnMoves(board, 'player');
    expect(legalMoves).toHaveLength(1);
    expect(legalMoves[0].from).toEqual({ row: 5, col: 4 });
    expect(legalMoves[0].to).toEqual({ row: 1, col: 4 });
    expect(legalMoves[0].captured).toHaveLength(2);

    expect(rules.getMovablePositions(board, 'player')).toEqual([{ row: 5, col: 4 }]);
    expect(rules.getValidNextStepsForPosition(board, 'player', { row: 5, col: 0 })).toEqual([]);
    expect(rules.getValidNextStepsForPosition(board, 'player', { row: 5, col: 4 })).toEqual([
      { from: { row: 5, col: 4 }, to: { row: 3, col: 6 }, captured: { row: 4, col: 5 } },
    ]);
  });

  it('should support flying king long-range movement and long-range capture', () => {
    const board = createEmptyBoard();
    board[7][0] = { id: 1, color: 'player', isKing: true };

    const simpleMoves = rules.getLegalTurnMoves(board, 'player');
    expect(simpleMoves.length).toBe(7);

    // Coloca inimigo na diagonal e verifica pousos múltiplos após a captura
    board[4][3] = { id: 2, color: 'opponent', isKing: false };
    const captureMoves = rules.getLegalTurnMoves(board, 'player');
    expect(captureMoves.length).toBe(4);
    expect(captureMoves.map((m) => m.to)).toEqual([
      { row: 3, col: 4 },
      { row: 2, col: 5 },
      { row: 1, col: 6 },
      { row: 0, col: 7 },
    ]);
    expect(rules.countPieces(board).playerKings).toBe(1);
  });

  it('should block flying king capture when two pieces are adjacent on the diagonal or already captured', () => {
    const board = createEmptyBoard();
    board[7][0] = { id: 1, color: 'player', isKing: true };
    board[5][2] = { id: 2, color: 'opponent', isKing: false };
    board[4][3] = { id: 3, color: 'opponent', isKing: false };

    const moves = rules.getLegalTurnMoves(board, 'player');
    expect(rules.hasMandatoryCapture(board, 'player')).toBe(false);
    expect(moves.map((m) => m.to)).toEqual([{ row: 6, col: 1 }]);
  });

  it('should not recapture the same piece twice during a flying king chain', () => {
    const board = createEmptyBoard();
    board[5][2] = { id: 1, color: 'player', isKing: true };
    board[4][3] = { id: 2, color: 'opponent', isKing: false };
    board[2][3] = { id: 3, color: 'opponent', isKing: false };
    board[2][1] = { id: 4, color: 'opponent', isKing: false };

    const moves = rules.getLegalTurnMoves(board, 'player');
    expect(moves.every((m) => m.captured.length <= 3)).toBe(true);
    for (const move of moves) {
      const uniqueCaptured = new Set(move.captured.map((p) => `${p.row},${p.col}`));
      expect(uniqueCaptured.size).toBe(move.captured.length);
    }
  });

  it('should promote piece on applyStep and applyTurnMove when reaching promotion row', () => {
    const board = createEmptyBoard();
    board[1][2] = { id: 1, color: 'player', isKing: false };
    board[6][3] = { id: 2, color: 'opponent', isKing: false };

    const noPromo = rules.applyStep(
      board,
      { from: { row: 1, col: 2 }, to: { row: 0, col: 1 }, captured: null },
      false,
    );
    expect(noPromo.promoted).toBe(false);
    expect(noPromo.movedPiece.isKing).toBe(false);

    const withPromo = rules.applyStep(
      board,
      { from: { row: 1, col: 2 }, to: { row: 0, col: 1 }, captured: null },
      true,
    );
    expect(withPromo.promoted).toBe(true);
    expect(withPromo.movedPiece.isKing).toBe(true);

    const oppPromo = rules.applyTurnMove(board, {
      from: { row: 6, col: 3 },
      to: { row: 7, col: 2 },
      path: [
        { row: 6, col: 3 },
        { row: 7, col: 2 },
      ],
      captured: [],
    });
    expect(oppPromo.promoted).toBe(true);
    expect(rules.countPieces(oppPromo.board).opponentKings).toBe(1);
  });

  it('should handle inCaptureChain steps and empty positions gracefully', () => {
    const board = createEmptyBoard();
    board[3][6] = { id: 1, color: 'player', isKing: false };
    board[2][5] = { id: 2, color: 'opponent', isKing: false };

    const chainSteps = rules.getValidNextStepsForPosition(
      board,
      'player',
      { row: 3, col: 6 },
      true,
    );
    expect(chainSteps).toHaveLength(1);
    expect(chainSteps[0].to).toEqual({ row: 1, col: 4 });

    expect(rules.getValidNextStepsForPosition(board, 'player', { row: 0, col: 0 }, false)).toEqual(
      [],
    );
    expect(rules.getValidNextStepsForPosition(board, 'opponent', { row: 3, col: 6 }, true)).toEqual(
      [],
    );
    expect(
      rules.getValidNextStepsForPosition(board, 'player', { row: 3, col: 6 }, true),
    ).toHaveLength(1);

    const noMoreBoard = createEmptyBoard();
    noMoreBoard[3][6] = { id: 1, color: 'player', isKing: false };
    expect(
      rules.getValidNextStepsForPosition(noMoreBoard, 'player', { row: 3, col: 6 }, true),
    ).toEqual([]);
  });

  it('should throw when applying step or turn move from an empty cell', () => {
    const empty: Board = createEmptyBoard();

    expect(() =>
      rules.applyStep(
        empty,
        { from: { row: 0, col: 0 }, to: { row: 1, col: 1 }, captured: null },
        true,
      ),
    ).toThrow();

    expect(() =>
      rules.applyTurnMove(empty, {
        from: { row: 0, col: 0 },
        to: { row: 1, col: 1 },
        path: [
          { row: 0, col: 0 },
          { row: 1, col: 1 },
        ],
        captured: [],
      }),
    ).toThrow();
  });
});
