import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { BoardCellView } from '../../models/checkers.model';
import { CheckersSquare } from './checkers-square';

function makeCell(overrides: Partial<BoardCellView> = {}): BoardCellView {
  return {
    key: '5,0',
    row: 5,
    col: 0,
    coord: 'A3',
    isDark: true,
    piece: null,
    isSelected: false,
    isValidTarget: false,
    isCaptureTarget: false,
    isMustCapturePiece: false,
    isLastMove: false,
    isInteractive: false,
    ariaLabel: 'Casa A3, vazia',
    ...overrides,
  };
}

describe('CheckersSquare', () => {
  let fixture: ComponentFixture<CheckersSquare>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckersSquare],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckersSquare);
  });

  it('should render dark square with piece, king crown, and emit cellClick on click', async () => {
    const cell = makeCell({
      piece: { id: 1, color: 'player', isKing: true },
      isSelected: true,
      isMustCapturePiece: true,
      isLastMove: true,
      isInteractive: true,
      ariaLabel: 'Casa A3, Dama clara, selecionada',
    });
    fixture.componentRef.setInput('cell', cell);
    await fixture.whenStable();

    const spy = vi.fn();
    fixture.componentInstance.cellClick.subscribe(spy);

    const btn = (fixture.nativeElement as HTMLElement).querySelector(
      'button.square',
    ) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(btn.classList.contains('dark')).toBe(true);
    expect(btn.classList.contains('selected')).toBe(true);
    expect(btn.classList.contains('last-move')).toBe(true);
    expect(btn.querySelector('.piece.player.king.must-capture')).toBeTruthy();
    expect(btn.querySelector('.crown')?.textContent?.trim()).toBe('♛');

    btn.click();
    expect(spy).toHaveBeenCalledWith(cell);
  });

  it('should render valid capture target dot and ignore clicks on light squares', async () => {
    const targetCell = makeCell({
      isValidTarget: true,
      isCaptureTarget: true,
      ariaLabel: 'Casa B4, vazia, destino de captura',
    });
    fixture.componentRef.setInput('cell', targetCell);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.move-dot.capture')).toBeTruthy();

    const lightCell = makeCell({ isDark: false, key: '0,0', row: 0, col: 0 });
    fixture.componentRef.setInput('cell', lightCell);
    await fixture.whenStable();

    const spy = vi.fn();
    fixture.componentInstance.cellClick.subscribe(spy);

    const btn = el.querySelector('button.square') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    (fixture.componentInstance as unknown as { onClick: () => void }).onClick();
    expect(spy).not.toHaveBeenCalled();
  });
});
