import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RiverRaidPlayerJet } from './river-raid-player-jet';

describe('RiverRaidPlayerJet', () => {
  let component: RiverRaidPlayerJet;
  let fixture: ComponentFixture<RiverRaidPlayerJet>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverRaidPlayerJet],
    }).compileComponents();

    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidPlayerJet);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should render player jet and active bullets', async () => {
    expect(component).toBeTruthy();

    engine.bullets.set([
      { id: 1, type: 'BULLET', x: 200, y: 300, width: 6, height: 14, speedX: 0, active: true },
      { id: 2, type: 'BULLET', x: 200, y: 260, width: 6, height: 14, speedX: 0, active: true },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.player-jet')).toBeTruthy();
    expect(el.querySelectorAll('.bullet')).toHaveLength(2);
  });
});
