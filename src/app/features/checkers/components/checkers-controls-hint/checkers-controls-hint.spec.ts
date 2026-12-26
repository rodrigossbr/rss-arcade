import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckersControlsHint } from './checkers-controls-hint';

describe('CheckersControlsHint', () => {
  let fixture: ComponentFixture<CheckersControlsHint>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckersControlsHint],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckersControlsHint);
    await fixture.whenStable();
  });

  it('should render controls and rules hint', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Captura obrigatória');
    expect(text).toContain('Desfazer');
  });
});
