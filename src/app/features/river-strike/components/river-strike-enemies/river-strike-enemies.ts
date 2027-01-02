import { Component, inject } from '@angular/core';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';

@Component({
  selector: 'app-river-strike-enemies',
  imports: [],
  templateUrl: './river-strike-enemies.html',
  styleUrl: './river-strike-enemies.scss',
})
export class RiverStrikeEnemies {
  protected readonly engine = inject(RiverStrikeEngineService);
}
