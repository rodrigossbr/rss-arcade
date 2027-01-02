import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RiverStrikeEnemies } from './river-strike-enemies';

describe('RiverStrikeEnemies', () => {
  let component: RiverStrikeEnemies;
  let fixture: ComponentFixture<RiverStrikeEnemies>;
  let engine: RiverStrikeEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverStrikeEnemies],
    }).compileComponents();

    engine = TestBed.inject(RiverStrikeEngineService);
    fixture = TestBed.createComponent(RiverStrikeEnemies);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should render all entity types with inline translate positioning intact', async () => {
    expect(component).toBeTruthy();
    engine.enemies.set([
      {
        id: 1,
        type: 'ENEMY_HELI',
        x: 200,
        y: 140,
        width: 40,
        height: 30,
        speedX: 2,
        active: true,
        hp: 1,
        maxHp: 1,
      },
      {
        id: 2,
        type: 'ENEMY_JET',
        x: 320,
        y: 220,
        width: 42,
        height: 24,
        speedX: -5,
        active: true,
        hp: 1,
        maxHp: 1,
      },
      {
        id: 3,
        type: 'BRIDGE',
        x: 120,
        y: 50,
        width: 360,
        height: 36,
        speedX: 0,
        active: true,
        hp: 2,
        maxHp: 4,
      },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const heli = el.querySelector('.entity.ENEMY_HELI') as HTMLElement;
    expect(heli.style.transform).toContain('translate(200px, 140px)');
    expect(el.querySelector('.sprite.jet.face-left')).toBeTruthy();
    expect(el.querySelector('.bridge-hp-fill')?.getAttribute('style')).toContain('50%');
  });
});
