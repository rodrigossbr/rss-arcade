import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RiverStrikeSlices } from './river-strike-slices';

describe('RiverStrikeSlices', () => {
  let component: RiverStrikeSlices;
  let fixture: ComponentFixture<RiverStrikeSlices>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverStrikeSlices],
    }).compileComponents();

    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikeSlices);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should render banks, central islands, and bridge abutment rows', async () => {
    expect(component).toBeTruthy();
    engine.riverSlices.set([
      {
        id: 1,
        y: 100,
        height: 20,
        leftBank: 15,
        rightBank: 15,
        islandStart: 42,
        islandWidth: 16,
      },
      {
        id: 2,
        y: 120,
        height: 20,
        leftBank: 22,
        rightBank: 22,
        isBridgeRow: true,
      },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.river-slice')).toHaveLength(2);
    expect(el.querySelector('.island')).toBeTruthy();
    expect(el.querySelector('.bridge-row')).toBeTruthy();
  });
});
