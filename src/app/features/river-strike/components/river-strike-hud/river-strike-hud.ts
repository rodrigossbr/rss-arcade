import { Component, computed, inject } from '@angular/core';
import { RiverStrikeStagesData } from '@feature/river-strike/data/river-strike-stages.data';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-river-strike-hud',
  imports: [RssI18nTranslatePipe],
  templateUrl: './river-strike-hud.html',
  styleUrl: './river-strike-hud.scss',
})
export class RiverStrikeHud {
  protected readonly engine = inject(RiverStrikeEngineService);
  protected readonly totalStages = RiverStrikeStagesData.TOTAL_STAGES;

  protected readonly formattedScore = computed(() =>
    this.engine.score().toString().padStart(6, '0'),
  );

  protected readonly formattedHighScore = computed(() =>
    this.engine.highScore().toString().padStart(6, '0'),
  );

  protected readonly fuelColor = computed(() => {
    const f = this.engine.fuel();
    if (f > 50) return '#4ade80';
    if (f > 25) return '#facc15';
    return '#ef4444';
  });

  protected readonly isFuelCritical = computed(() => this.engine.fuel() < 20);
}
