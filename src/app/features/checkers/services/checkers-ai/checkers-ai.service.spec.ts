import { TestBed } from '@angular/core/testing';
import { BOARD_SIZE, BoardCell } from '../../models/checkers.model';
import { CheckersRulesService } from '../checkers-rules/checkers-rules.service';
import { CheckersAiService } from './checkers-ai.service';

function createEmptyBoard(): BoardCell[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null as BoardCell),
  );
}

describe('CheckersAiService', () => {
  let ai: CheckersAiService;
  let rules: CheckersRulesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    ai = TestBed.inject(CheckersAiService);
    rules = TestBed.inject(CheckersRulesService);
  });

  it('should return null when no legal moves exist', () => {
    const board = createEmptyBoard();
    expect(ai.chooseBestMove(board, 'opponent', 'medium')).toBeNull();
  });

  it('should immediately return the only legal move when there is just one option', () => {
    const board = createEmptyBoard();
    board[1][0] = { id: 1, color: 'opponent', isKing: false };

    const move = ai.chooseBestMove(board, 'opponent', 'hard');
    expect(move).not.toBeNull();
    expect(move?.to).toEqual({ row: 2, col: 1 });
  });

  it('should choose winning capture move across easy, medium, and hard difficulties', () => {
    const board = createEmptyBoard();
    board[2][3] = { id: 1, color: 'opponent', isKing: false };
    board[3][4] = { id: 2, color: 'player', isKing: false };
    board[2][1] = { id: 3, color: 'opponent', isKing: false };

    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      const move = ai.chooseBestMove(board, 'opponent', difficulty, () => 0.5);
      expect(move).not.toBeNull();
      expect(move?.captured).toEqual([{ row: 3, col: 4 }]);
      expect(move?.to).toEqual({ row: 4, col: 5 });
    }
  });

  it('should find legal opening moves on initial board with alpha-beta pruning', () => {
    const board = rules.createInitialBoard();
    const easyMove = ai.chooseBestMove(board, 'opponent', 'easy', () => 0.25);
    const mediumMove = ai.chooseBestMove(board, 'opponent', 'medium', () => 0.0);
    const hardMove = ai.chooseBestMove(board, 'opponent', 'hard', () => 0.0);

    expect(easyMove).not.toBeNull();
    expect(mediumMove).not.toBeNull();
    expect(hardMove).not.toBeNull();
  });

  it('should prefer promoting a piece to a king when advantageous', () => {
    const board = createEmptyBoard();
    board[6][1] = { id: 1, color: 'opponent', isKing: false };
    board[0][7] = { id: 2, color: 'opponent', isKing: false };
    board[5][6] = { id: 3, color: 'player', isKing: false };

    const move = ai.chooseBestMove(board, 'opponent', 'medium', () => 0);
    expect(move).not.toBeNull();
    expect(move?.to.row).toBe(7);
  });

  it('should evaluate boards accurately for win, loss, material and king advantage', () => {
    const aiWinBoard = createEmptyBoard();
    aiWinBoard[3][2] = { id: 1, color: 'opponent', isKing: true };
    expect(ai.evaluateBoard(aiWinBoard, 'opponent')).toBe(100_000);
    expect(ai.evaluateBoard(aiWinBoard, 'player')).toBe(-100_000);

    const aiLossBoard = createEmptyBoard();
    aiLossBoard[3][2] = { id: 1, color: 'player', isKing: false };
    expect(ai.evaluateBoard(aiLossBoard, 'opponent')).toBe(-100_000);
    expect(ai.evaluateBoard(aiLossBoard, 'player')).toBe(100_000);

    const kingAdvantage = createEmptyBoard();
    kingAdvantage[3][4] = { id: 1, color: 'opponent', isKing: true };
    kingAdvantage[0][1] = { id: 2, color: 'opponent', isKing: false };
    kingAdvantage[7][0] = { id: 3, color: 'player', isKing: false };
    expect(ai.evaluateBoard(kingAdvantage, 'opponent')).toBeGreaterThan(200);
  });
});
