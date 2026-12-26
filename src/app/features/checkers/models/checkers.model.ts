export const BOARD_SIZE = 8;
export const MAX_MOVES_WITHOUT_PROGRESS = 40;

export type PlayerColor = 'player' | 'opponent';

export type GameMode = 'ai' | 'pvp';

export type AiDifficulty = 'easy' | 'medium' | 'hard';

export type CheckersGameStatus = 'IDLE' | 'PLAYING' | 'GAME_OVER';

export type CheckersWinner = PlayerColor | 'draw' | null;

export interface Position {
  readonly row: number;
  readonly col: number;
}

export interface Piece {
  readonly id: number;
  readonly color: PlayerColor;
  readonly isKing: boolean;
}

export type BoardCell = Piece | null;

export type Board = readonly (readonly BoardCell[])[];

export interface CheckersStep {
  readonly from: Position;
  readonly to: Position;
  readonly captured: Position | null;
}

export interface CheckersTurnMove {
  readonly from: Position;
  readonly to: Position;
  readonly path: readonly Position[];
  readonly captured: readonly Position[];
}

export interface LastMoveHighlight {
  readonly from: Position;
  readonly to: Position;
}

export interface CheckersHistorySnapshot {
  readonly board: Board;
  readonly currentTurn: PlayerColor;
  readonly movesWithoutProgress: number;
  readonly lastMove: LastMoveHighlight | null;
  readonly capturedByPlayer: number;
  readonly capturedByOpponent: number;
}

export interface BoardCellView {
  readonly key: string;
  readonly row: number;
  readonly col: number;
  readonly coord: string;
  readonly isDark: boolean;
  readonly piece: Piece | null;
  readonly isSelected: boolean;
  readonly isValidTarget: boolean;
  readonly isCaptureTarget: boolean;
  readonly isMustCapturePiece: boolean;
  readonly isLastMove: boolean;
  readonly isInteractive: boolean;
  readonly ariaLabel: string;
}
