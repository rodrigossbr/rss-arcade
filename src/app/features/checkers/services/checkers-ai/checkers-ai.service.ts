import { inject, Injectable } from '@angular/core';
import {
  AiDifficulty,
  BOARD_SIZE,
  Board,
  CheckersTurnMove,
  PlayerColor,
} from '../../models/checkers.model';
import { CheckersRulesService } from '../checkers-rules/checkers-rules.service';

const DIFFICULTY_DEPTH: Record<AiDifficulty, number> = {
  easy: 2,
  medium: 4,
  hard: 6,
};

const WIN_SCORE = 100_000;
const MAN_VALUE = 100;
const KING_VALUE = 320;

@Injectable({
  providedIn: 'root',
})
export class CheckersAiService {
  private readonly rules = inject(CheckersRulesService);

  public chooseBestMove(
    board: Board,
    aiColor: PlayerColor,
    difficulty: AiDifficulty,
    randomFn: () => number = Math.random,
  ): CheckersTurnMove | null {
    const legalMoves = this.orderMoves(
      board,
      this.rules.getLegalTurnMoves(board, aiColor),
      aiColor,
    );
    if (legalMoves.length === 0) {
      return null;
    }

    if (legalMoves.length === 1) {
      return legalMoves[0];
    }

    const depth = DIFFICULTY_DEPTH[difficulty];
    let bestScore = -Infinity;
    let bestMoves: CheckersTurnMove[] = [];

    for (const move of legalMoves) {
      const { board: nextBoard } = this.rules.applyTurnMove(board, move);
      let score = this.minimax(nextBoard, depth - 1, -Infinity, Infinity, false, aiColor);

      if (difficulty === 'easy') {
        score += (randomFn() - 0.5) * 35;
      }

      if (score > bestScore) {
        bestScore = score;
        bestMoves = [move];
      } else if (score === bestScore) {
        bestMoves.push(move);
      }
    }

    const index = Math.floor(randomFn() * bestMoves.length);
    return bestMoves[index] ?? bestMoves[0];
  }

  public evaluateBoard(board: Board, aiColor: PlayerColor): number {
    const opponentColor = this.rules.getOpponent(aiColor);
    const counts = this.rules.countPieces(board);
    const aiTotal = aiColor === 'opponent' ? counts.opponent : counts.player;
    const humanTotal = aiColor === 'opponent' ? counts.player : counts.opponent;

    if (humanTotal === 0) {
      return WIN_SCORE;
    }
    if (aiTotal === 0) {
      return -WIN_SCORE;
    }

    let score = 0;

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = board[row][col];
        if (!piece) {
          continue;
        }

        const isAi = piece.color === aiColor;
        const sign = isAi ? 1 : -1;
        let pieceScore = piece.isKing ? KING_VALUE : MAN_VALUE;

        // Controle do centro do tabuleiro
        if (row >= 2 && row <= 5 && col >= 2 && col <= 5) {
          pieceScore += piece.isKing ? 24 : 14;
        }

        // Borda lateral oferece proteção contra capturas
        if (col === 0 || col === BOARD_SIZE - 1) {
          pieceScore += 6;
        }

        if (!piece.isKing) {
          // Avanço rumo à coroação
          const advancement = piece.color === 'opponent' ? row : BOARD_SIZE - 1 - row;
          pieceScore += advancement * 8;

          // Proteção da fileira de fundo
          const isBackRow =
            (piece.color === 'opponent' && row === 0) ||
            (piece.color === 'player' && row === BOARD_SIZE - 1);
          if (isBackRow) {
            pieceScore += 16;
          }
        }

        score += sign * pieceScore;
      }
    }

    // Fator de mobilidade leve
    const aiMobility = this.rules.getLegalTurnMoves(board, aiColor).length;
    const opponentMobility = this.rules.getLegalTurnMoves(board, opponentColor).length;
    score += (aiMobility - opponentMobility) * 4;

    return score;
  }

  private minimax(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    aiColor: PlayerColor,
  ): number {
    const activeColor = isMaximizing ? aiColor : this.rules.getOpponent(aiColor);
    const legalMoves = this.rules.getLegalTurnMoves(board, activeColor);

    if (legalMoves.length === 0) {
      return isMaximizing ? -WIN_SCORE - depth : WIN_SCORE + depth;
    }

    if (depth === 0) {
      return this.evaluateBoard(board, aiColor);
    }

    const orderedMoves = this.orderMoves(board, legalMoves, activeColor);

    if (isMaximizing) {
      let maxEval = -Infinity;
      let nextAlpha = alpha;

      for (const move of orderedMoves) {
        const { board: nextBoard } = this.rules.applyTurnMove(board, move);
        const evaluation = this.minimax(nextBoard, depth - 1, nextAlpha, beta, false, aiColor);
        if (evaluation > maxEval) {
          maxEval = evaluation;
        }
        if (evaluation > nextAlpha) {
          nextAlpha = evaluation;
        }
        if (beta <= nextAlpha) {
          break;
        }
      }
      return maxEval;
    }

    let minEval = Infinity;
    let nextBeta = beta;

    for (const move of orderedMoves) {
      const { board: nextBoard } = this.rules.applyTurnMove(board, move);
      const evaluation = this.minimax(nextBoard, depth - 1, alpha, nextBeta, true, aiColor);
      if (evaluation < minEval) {
        minEval = evaluation;
      }
      if (evaluation < nextBeta) {
        nextBeta = evaluation;
      }
      if (nextBeta <= alpha) {
        break;
      }
    }
    return minEval;
  }

  private orderMoves(
    board: Board,
    moves: CheckersTurnMove[],
    color: PlayerColor,
  ): CheckersTurnMove[] {
    return [...moves].sort(
      (a, b) => this.movePriority(board, b, color) - this.movePriority(board, a, color),
    );
  }

  private movePriority(board: Board, move: CheckersTurnMove, color: PlayerColor): number {
    let priority = move.captured.length * 100;
    const piece = board[move.from.row][move.from.col];
    if (piece && !piece.isKing && this.rules.isPromotionRow(move.to.row, color)) {
      priority += 60;
    }
    if (move.to.row >= 2 && move.to.row <= 5 && move.to.col >= 2 && move.to.col <= 5) {
      priority += 10;
    }
    return priority;
  }
}
