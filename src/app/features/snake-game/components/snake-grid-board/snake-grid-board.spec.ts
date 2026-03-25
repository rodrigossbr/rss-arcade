import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SnakeGridBoard } from './snake-grid-board';

describe('SnakeGridBoard', () => {
  let component: SnakeGridBoard;
  let fixture: ComponentFixture<SnakeGridBoard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnakeGridBoard],
    }).compileComponents();

    fixture = TestBed.createComponent(SnakeGridBoard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
