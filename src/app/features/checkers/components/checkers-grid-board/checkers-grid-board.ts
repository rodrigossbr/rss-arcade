import { Component, computed, inject } from '@angular/core';
import { BOARD_SIZE, Piece } from '../../models/checkers.model';
import { CheckersEngineService } from '../../services/checkers-engine/checkers-engine.service';
import { CheckersOverlay } from '../checkers-overlay/checkers-overlay';

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;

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

@Component({
  selector: 'app-checkers-grid-board',
  imports: [CheckersOverlay],
  templateUrl: './checkers-grid-board.html',
  styleUrl: './checkers-grid-board.scss',
})
export class CheckersGridBoard {
  protected readonly game = inject(CheckersEngineService);

  protected readonly cells = computed<readonly BoardCellView[]>(() => {
    const board = this.game.board();
    const selected = this.game.selectedPos();
    const validSteps = this.game.validSteps();
    const movableKeys = this.game.movablePositionKeys();
    const mustCapture = this.game.mustCapture();
    const lastMove = this.game.lastMove();
    const isPlaying = this.game.status() === 'PLAYING' && !this.game.isAiThinking();

    const validMap = new Map<string, boolean>();
    for (const step of validSteps) {
      validMap.set(`${step.to.row},${step.to.col}`, step.captured !== null);
    }

    const result: BoardCellView[] = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const key = `${row},${col}`;
        const isDark = (row + col) % 2 === 1;
        const piece = board[row][col];
        const coord = `${COL_LABELS[col]}${BOARD_SIZE - row}`;
        const isSelected = selected?.row === row && selected?.col === col;
        const isValidTarget = validMap.has(key);
        const isCaptureTarget = validMap.get(key) === true;
        const isMustCapturePiece = mustCapture && movableKeys.has(key);
        const isLastMove =
          (lastMove?.from.row === row && lastMove?.from.col === col) ||
          (lastMove?.to.row === row && lastMove?.to.col === col);
        const isInteractive = isPlaying && isDark && (isValidTarget || movableKeys.has(key));

        result.push({
          key,
          row,
          col,
          coord,
          isDark,
          piece,
          isSelected,
          isValidTarget,
          isCaptureTarget,
          isMustCapturePiece,
          isLastMove,
          isInteractive,
          ariaLabel: this.buildAriaLabel(coord, piece, isSelected, isValidTarget, isCaptureTarget),
        });
      }
    }

    return result;
  });

  protected onCellClick(cell: BoardCellView): void {
    if (!cell.isDark) {
      return;
    }
    this.game.selectCell(cell.row, cell.col);
  }

  private buildAriaLabel(
    coord: string,
    piece: Piece | null,
    isSelected: boolean,
    isValidTarget: boolean,
    isCaptureTarget: boolean,
  ): string {
    const parts: string[] = [`Casa ${coord}`];

    if (piece) {
      const owner = piece.color === 'player' ? 'clara' : 'escura';
      const kind = piece.isKing ? 'Dama' : 'Peça';
      parts.push(`${kind} ${owner}`);
    } else {
      parts.push('vazia');
    }

    if (isSelected) {
      parts.push('selecionada');
    } else if (isCaptureTarget) {
      parts.push('destino de captura');
    } else if (isValidTarget) {
      parts.push('destino válido');
    }

    return parts.join(', ');
  }
}
