import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RiverRaidSlices } from './river-raid-slices';

describe('RiverRaidSlices', () => {
  let component: RiverRaidSlices;
  let fixture: ComponentFixture<RiverRaidSlices>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverRaidSlices],
    }).compileComponents();

    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidSlices);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should create and render river slices with left and right banks', async () => {
    expect(component).toBeTruthy();

    engine.riverSlices.set([
      { id: 1, y: 0, height: 40, leftBank: 20, rightBank: 25 },
      { id: 2, y: 40, height: 40, leftBank: 18, rightBank: 22 },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.river-slice')).toHaveLength(2);
    expect(el.querySelectorAll('.bank.left')).toHaveLength(2);
    expect(el.querySelectorAll('.bank.right')).toHaveLength(2);
  });
});
