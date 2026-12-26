import { Component, input, output } from '@angular/core';
import { BoardCellView } from '../../models/checkers.model';

@Component({
  selector: 'app-checkers-square',
  imports: [],
  templateUrl: './checkers-square.html',
  styleUrl: './checkers-square.scss',
})
export class CheckersSquare {
  public readonly cell = input.required<BoardCellView>();
  public readonly cellClick = output<BoardCellView>();

  protected onClick(): void {
    const currentCell = this.cell();
    if (!currentCell.isDark) {
      return;
    }
    this.cellClick.emit(currentCell);
  }
}
