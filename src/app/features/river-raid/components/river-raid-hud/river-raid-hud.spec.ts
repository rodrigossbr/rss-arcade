import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RiverRaidHud } from './river-raid-hud';

describe('RiverRaidHud', () => {
  let component: RiverRaidHud;
  let fixture: ComponentFixture<RiverRaidHud>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverRaidHud],
    }).compileComponents();

    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidHud);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should format score and reflect high, warning, and critical fuel states', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    engine.score.set(120);
    engine.fuel.set(80);
    await fixture.whenStable();
    expect(el.textContent).toContain('000120');

    engine.fuel.set(40);
    await fixture.whenStable();
    expect(el.querySelector('.fuel-bar')?.getAttribute('style')).toContain('40%');

    engine.fuel.set(15);
    await fixture.whenStable();
    expect(el.querySelector('.fuel-bar')?.classList.contains('critical')).toBe(true);
  });
});
