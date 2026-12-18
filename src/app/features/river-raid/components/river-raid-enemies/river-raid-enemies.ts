import { Component, inject } from '@angular/core';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-enemies',
  templateUrl: './river-raid-enemies.html',
  styleUrl: './river-raid-enemies.scss',
})
export class RiverRaidEnemies {
  protected readonly engine = inject(RiverRaidEngineService);
}
