import { Injectable } from '@angular/core';
import {
  BOARD_SIZE,
  Board,
  BoardCell,
  CheckersStep,
  CheckersTurnMove,
  Piece,
  PlayerColor,
  Position,
} from '../../models/checkers.model';

const ALL_DIAGONALS: readonly Position[] = [
  { row: -1, col: -1 },
  { row: -1, col: 1 },
  { row: 1, col: -1 },
  { row: 1, col: 1 },
];

@Injectable({
  providedIn: 'root',
})
export class CheckersRulesService {
  public createInitialBoard(): Board {
    let nextId = 1;
    const grid: BoardCell[][] = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
      const cells: BoardCell[] = [];
      for (let col = 0; col < BOARD_SIZE; col++) {
        const isDarkSquare = this.isPlayableSquare(row, col);
        if (isDarkSquare && row < 3) {
          cells.push({ id: nextId++, color: 'opponent', isKing: false });
        } else if (isDarkSquare && row > 4) {
          cells.push({ id: nextId++, color: 'player', isKing: false });
        } else {
          cells.push(null);
        }
      }
      grid.push(cells);
    }

    return grid;
  }

  public isInsideBoard(row: number, col: number): boolean {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
  }

  public isPlayableSquare(row: number, col: number): boolean {
    return (row + col) % 2 === 1;
  }

  public getOpponent(color: PlayerColor): PlayerColor {
    return color === 'player' ? 'opponent' : 'player';
  }

  public isPromotionRow(row: number, color: PlayerColor): boolean {
    return color === 'player' ? row === 0 : row === BOARD_SIZE - 1;
  }

  public countPieces(board: Board): {
    player: number;
    opponent: number;
    playerKings: number;
    opponentKings: number;
  } {
    let player = 0;
    let opponent = 0;
    let playerKings = 0;
    let opponentKings = 0;

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = board[row][col];
        if (!piece) {
          continue;
        }
        if (piece.color === 'player') {
          player++;
          if (piece.isKing) {
            playerKings++;
          }
        } else {
          opponent++;
          if (piece.isKing) {
            opponentKings++;
          }
        }
      }
    }

    return { player, opponent, playerKings, opponentKings };
  }

  /**
   * Retorna todos os movimentos completos legais para um jogador.
   * Segue Damas Brasileiras: captura obrigatória com lei da maioria
   * (somente as cadeias que capturam o maior número de peças).
   */
  public getLegalTurnMoves(board: Board, color: PlayerColor): CheckersTurnMove[] {
    const captureMoves: CheckersTurnMove[] = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = board[row][col];
        if (!piece || piece.color !== color) {
          continue;
        }
        const sequences = this.getCaptureSequencesForPiece(board, { row, col });
        captureMoves.push(...sequences);
      }
    }

    if (captureMoves.length > 0) {
      const maxCaptures = Math.max(...captureMoves.map((move) => move.captured.length));
      return captureMoves.filter((move) => move.captured.length === maxCaptures);
    }

    const simpleMoves: CheckersTurnMove[] = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = board[row][col];
        if (!piece || piece.color !== color) {
          continue;
        }
        const steps = this.getSimpleStepsForPiece(board, { row, col }, piece);
        for (const step of steps) {
          simpleMoves.push({
            from: step.from,
            to: step.to,
            path: [step.from, step.to],
            captured: [],
          });
        }
      }
    }

    return simpleMoves;
  }

  /**
   * Retorna os primeiros passos válidos a partir de uma casa selecionada,
   * respeitando a captura obrigatória (e lei da maioria) ou a continuação de cadeia.
   */
  public getValidNextStepsForPosition(
    board: Board,
    color: PlayerColor,
    pos: Position,
    inCaptureChain = false,
  ): CheckersStep[] {
    const piece = board[pos.row]?.[pos.col];
    if (!piece || piece.color !== color) {
      return [];
    }

    if (inCaptureChain) {
      const sequences = this.getCaptureSequencesForPiece(board, pos);
      if (sequences.length === 0) {
        return [];
      }
      const maxCaptures = Math.max(...sequences.map((seq) => seq.captured.length));
      return this.extractUniqueFirstSteps(
        sequences.filter((seq) => seq.captured.length === maxCaptures),
      );
    }

    const legalMoves = this.getLegalTurnMoves(board, color).filter(
      (move) => move.from.row === pos.row && move.from.col === pos.col,
    );

    return this.extractUniqueFirstSteps(legalMoves);
  }

  /**
   * Retorna todas as posições de peças que podem iniciar um lance legal no turno atual.
   */
  public getMovablePositions(board: Board, color: PlayerColor): Position[] {
    const legalMoves = this.getLegalTurnMoves(board, color);
    const seen = new Set<string>();
    const positions: Position[] = [];

    for (const move of legalMoves) {
      const key = `${move.from.row},${move.from.col}`;
      if (!seen.has(key)) {
        seen.add(key);
        positions.push(move.from);
      }
    }

    return positions;
  }

  public hasMandatoryCapture(board: Board, color: PlayerColor): boolean {
    const legalMoves = this.getLegalTurnMoves(board, color);
    return legalMoves.length > 0 && legalMoves[0].captured.length > 0;
  }

  /**
   * Aplica um único passo (movimento simples ou um salto dentro de uma cadeia).
   * Não promove a pedra enquanto ainda houver capturas encadeadas no mesmo turno.
   */
  public applyStep(
    board: Board,
    step: CheckersStep,
    promoteIfEligible: boolean,
  ): { board: Board; promoted: boolean; movedPiece: Piece } {
    const nextBoard = this.cloneBoard(board);
    const piece = nextBoard[step.from.row][step.from.col];
    if (!piece) {
      throw new Error(`No piece at (${step.from.row}, ${step.from.col})`);
    }

    nextBoard[step.from.row][step.from.col] = null;
    if (step.captured) {
      nextBoard[step.captured.row][step.captured.col] = null;
    }

    const shouldPromote =
      promoteIfEligible && !piece.isKing && this.isPromotionRow(step.to.row, piece.color);
    const movedPiece: Piece = shouldPromote ? { ...piece, isKing: true } : piece;
    nextBoard[step.to.row][step.to.col] = movedPiece;

    return {
      board: nextBoard,
      promoted: shouldPromote,
      movedPiece,
    };
  }

  /**
   * Aplica uma jogada completa de turno (movimento simples ou cadeia completa de capturas).
   */
  public applyTurnMove(
    board: Board,
    move: CheckersTurnMove,
  ): { board: Board; promoted: boolean; movedPiece: Piece } {
    const nextBoard = this.cloneBoard(board);
    const piece = nextBoard[move.from.row][move.from.col];
    if (!piece) {
      throw new Error(`No piece at (${move.from.row}, ${move.from.col})`);
    }

    nextBoard[move.from.row][move.from.col] = null;
    for (const capturedPos of move.captured) {
      nextBoard[capturedPos.row][capturedPos.col] = null;
    }

    const shouldPromote = !piece.isKing && this.isPromotionRow(move.to.row, piece.color);
    const movedPiece: Piece = shouldPromote ? { ...piece, isKing: true } : piece;
    nextBoard[move.to.row][move.to.col] = movedPiece;

    return {
      board: nextBoard,
      promoted: shouldPromote,
      movedPiece,
    };
  }

  public cloneBoard(board: Board): BoardCell[][] {
    return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
  }

  private extractUniqueFirstSteps(moves: readonly CheckersTurnMove[]): CheckersStep[] {
    const seen = new Set<string>();
    const steps: CheckersStep[] = [];

    for (const move of moves) {
      const to = move.path[1];
      const captured = move.captured[0] ?? null;
      const key = `${to.row},${to.col}:${captured ? `${captured.row},${captured.col}` : 'none'}`;
      if (!seen.has(key)) {
        seen.add(key);
        steps.push({
          from: move.from,
          to,
          captured,
        });
      }
    }

    return steps;
  }

  private getSimpleStepsForPiece(board: Board, pos: Position, piece: Piece): CheckersStep[] {
    const steps: CheckersStep[] = [];

    if (piece.isKing) {
      for (const dir of ALL_DIAGONALS) {
        let nextRow = pos.row + dir.row;
        let nextCol = pos.col + dir.col;

        while (this.isInsideBoard(nextRow, nextCol) && board[nextRow][nextCol] === null) {
          steps.push({
            from: pos,
            to: { row: nextRow, col: nextCol },
            captured: null,
          });
          nextRow += dir.row;
          nextCol += dir.col;
        }
      }
      return steps;
    }

    const forwardRow = piece.color === 'player' ? -1 : 1;
    for (const colDelta of [-1, 1]) {
      const nextRow = pos.row + forwardRow;
      const nextCol = pos.col + colDelta;
      if (this.isInsideBoard(nextRow, nextCol) && board[nextRow][nextCol] === null) {
        steps.push({
          from: pos,
          to: { row: nextRow, col: nextCol },
          captured: null,
        });
      }
    }

    return steps;
  }

  private getCaptureSequencesForPiece(board: Board, startPos: Position): CheckersTurnMove[] {
    const piece = board[startPos.row][startPos.col];
    if (!piece) {
      return [];
    }

    const results: CheckersTurnMove[] = [];
    this.searchCaptures(board, piece, startPos, [startPos], [], new Set<string>(), results);
    return results;
  }

  private searchCaptures(
    board: Board,
    piece: Piece,
    currentPos: Position,
    path: readonly Position[],
    captured: readonly Position[],
    capturedKeys: Set<string>,
    results: CheckersTurnMove[],
  ): void {
    const nextCaptures = this.getImmediateCaptures(board, piece, currentPos, capturedKeys);

    if (nextCaptures.length === 0) {
      if (captured.length > 0) {
        results.push({
          from: path[0],
          to: currentPos,
          path,
          captured,
        });
      }
      return;
    }

    for (const step of nextCaptures) {
      const capturedPos = step.captured!;
      const capturedKey = `${capturedPos.row},${capturedPos.col}`;
      const nextBoard = this.cloneBoard(board);
      nextBoard[currentPos.row][currentPos.col] = null;
      nextBoard[step.to.row][step.to.col] = piece;

      const nextCapturedKeys = new Set(capturedKeys);
      nextCapturedKeys.add(capturedKey);

      this.searchCaptures(
        nextBoard,
        piece,
        step.to,
        [...path, step.to],
        [...captured, capturedPos],
        nextCapturedKeys,
        results,
      );
    }
  }

  private getImmediateCaptures(
    board: Board,
    piece: Piece,
    pos: Position,
    alreadyCapturedKeys: Set<string>,
  ): CheckersStep[] {
    const captures: CheckersStep[] = [];
    const opponentColor = this.getOpponent(piece.color);

    if (piece.isKing) {
      for (const dir of ALL_DIAGONALS) {
        let row = pos.row + dir.row;
        let col = pos.col + dir.col;
        let enemyPos: Position | null = null;

        while (this.isInsideBoard(row, col)) {
          const cell = board[row][col];
          const key = `${row},${col}`;

          if (cell === null) {
            if (enemyPos) {
              captures.push({
                from: pos,
                to: { row, col },
                captured: enemyPos,
              });
            }
          } else if (alreadyCapturedKeys.has(key)) {
            break;
          } else if (cell.color === opponentColor && !enemyPos) {
            enemyPos = { row, col };
          } else {
            break;
          }

          row += dir.row;
          col += dir.col;
        }
      }
      return captures;
    }

    for (const dir of ALL_DIAGONALS) {
      const midRow = pos.row + dir.row;
      const midCol = pos.col + dir.col;
      const landRow = pos.row + dir.row * 2;
      const landCol = pos.col + dir.col * 2;

      if (!this.isInsideBoard(landRow, landCol)) {
        continue;
      }

      const midKey = `${midRow},${midCol}`;
      if (alreadyCapturedKeys.has(midKey)) {
        continue;
      }

      const midCell = board[midRow][midCol];
      const landCell = board[landRow][landCol];

      if (midCell && midCell.color === opponentColor && landCell === null) {
        captures.push({
          from: pos,
          to: { row: landRow, col: landCol },
          captured: { row: midRow, col: midCol },
        });
      }
    }

    return captures;
  }
}
