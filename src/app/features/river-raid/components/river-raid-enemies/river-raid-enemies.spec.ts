import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RiverRaidEnemies } from './river-raid-enemies';

describe('RiverRaidEnemies', () => {
  let component: RiverRaidEnemies;
  let fixture: ComponentFixture<RiverRaidEnemies>;
  let engine: RiverRaidEngineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RiverRaidEnemies],
    }).compileComponents();

    engine = TestBed.inject(RiverRaidEngineService);
    fixture = TestBed.createComponent(RiverRaidEnemies);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    engine.stopGame();
  });

  it('should create and render ships, helicopters, and fuel tanks', async () => {
    expect(component).toBeTruthy();

    engine.enemies.set([
      { id: 1, type: 'ENEMY_SHIP', x: 100, y: 50, width: 40, height: 30, speedX: 1, active: true },
      {
        id: 2,
        type: 'ENEMY_HELI',
        x: 150,
        y: 120,
        width: 35,
        height: 35,
        speedX: -1,
        active: true,
      },
      { id: 3, type: 'FUEL', x: 200, y: 180, width: 30, height: 45, speedX: 0, active: true },
    ]);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.sprite.ship')).toBeTruthy();
    expect(el.querySelector('.sprite.heli')).toBeTruthy();
    expect(el.querySelector('.fuel-label')?.textContent?.trim()).toBe('FUEL');
  });
});
