import { Component, inject } from '@angular/core';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';

@Component({
  selector: 'app-river-strike-slices',
  imports: [],
  templateUrl: './river-strike-slices.html',
  styleUrl: './river-strike-slices.scss',
})
export class RiverStrikeSlices {
  protected readonly engine = inject(RiverStrikeEngineService);
}
