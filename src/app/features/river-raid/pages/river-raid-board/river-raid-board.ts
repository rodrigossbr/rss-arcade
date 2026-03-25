import { ChangeDetectionStrategy, Component, inject, OnDestroy } from '@angular/core';
import { ArcadeBackButton } from '@app/shared';
import { RiverRaidEnemies } from '@feature/river-raid/components/river-raid-enemies/river-raid-enemies';
import { RiverRaidHud } from '@feature/river-raid/components/river-raid-hud/river-raid-hud';
import { RiverRaidOverlay } from '@feature/river-raid/components/river-raid-overlay/river-raid-overlay';
import { RiverRaidPlayerJet } from '@feature/river-raid/components/river-raid-player-jet/river-raid-player-jet';
import { RiverRaidSlices } from '@feature/river-raid/components/river-raid-slices/river-raid-slices';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-board',
  imports: [
    RiverRaidHud,
    ArcadeBackButton,
    RiverRaidEnemies,
    RiverRaidPlayerJet,
    RiverRaidSlices,
    RiverRaidOverlay,
  ],
  templateUrl: './river-raid-board.html',
  styleUrl: './river-raid-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
  },
})
export class RiverRaidBoard implements OnDestroy {
  protected readonly engine = inject(RiverRaidEngineService);

  public ngOnDestroy(): void {
    this.engine.stopGame();
  }
}
