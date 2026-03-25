import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SnakeGameScreenOverlay } from './snake-game-screen-overlay';

describe('SnakeGameScreenOverlay', () => {
  let component: SnakeGameScreenOverlay;
  let fixture: ComponentFixture<SnakeGameScreenOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SnakeGameScreenOverlay],
    }).compileComponents();

    fixture = TestBed.createComponent(SnakeGameScreenOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
