import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RiverStrikeHud } from './river-strike-hud';

describe('RiverStrikeHud', () => {
  let component: RiverStrikeHud;
  let fixture: ComponentFixture<RiverStrikeHud>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverStrikeHud],
    }).compileComponents();

    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikeHud);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should format score, stage progress, and fuel warning states', async () => {
    expect(component).toBeTruthy();
    const el = fixture.nativeElement as HTMLElement;

    engine.stageNumber.set(3);
    engine.stageProgress.set(60);
    engine.score.set(120);
    engine.fuel.set(40);
    await fixture.whenStable();

    expect(el.textContent).toContain('3/10');
    expect(el.textContent).toContain('000120');
    expect(el.querySelector('.progress-fill')?.getAttribute('style')).toContain('60%');
    expect(el.querySelector('.fuel-bar')?.getAttribute('style')).toContain('40%');

    engine.fuel.set(15);
    await fixture.whenStable();
    expect(el.querySelector('.fuel-bar')?.classList.contains('critical')).toBe(true);
  });
});
