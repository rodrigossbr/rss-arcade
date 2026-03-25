import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-enemies',
  imports: [NgClass],
  templateUrl: './river-raid-enemies.html',
  styleUrl: './river-raid-enemies.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RiverRaidEnemies {
  protected readonly engine = inject(RiverRaidEngineService);
}
