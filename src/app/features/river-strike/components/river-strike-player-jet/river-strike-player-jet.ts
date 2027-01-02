import { Component, inject } from '@angular/core';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';

@Component({
  selector: 'app-river-strike-player-jet',
  imports: [],
  templateUrl: './river-strike-player-jet.html',
  styleUrl: './river-strike-player-jet.scss',
})
export class RiverStrikePlayerJet {
  protected readonly engine = inject(RiverStrikeEngineService);
}
