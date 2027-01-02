import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RiverStrikePlayerJet } from './river-strike-player-jet';

describe('RiverStrikePlayerJet', () => {
  let component: RiverStrikePlayerJet;
  let fixture: ComponentFixture<RiverStrikePlayerJet>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverStrikePlayerJet],
    }).compileComponents();

    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikePlayerJet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should render player jet and active bullets', async () => {
    expect(component).toBeTruthy();
    engine.bullets.set([
      {
        id: 1,
        type: 'BULLET',
        x: 297,
        y: 500,
        width: 6,
        height: 12,
        speedX: 0,
        active: true,
        hp: 1,
        maxHp: 1,
      },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.player-jet')).toBeTruthy();
    expect(el.querySelectorAll('.bullet')).toHaveLength(1);
  });
});
