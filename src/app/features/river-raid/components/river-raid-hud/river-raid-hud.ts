import { Component, computed, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-hud',
  imports: [],
  templateUrl: './river-raid-hud.html',
  styleUrl: './river-raid-hud.scss',
})
export class RiverRaidHud {
  protected readonly engine = inject(RiverRaidEngineService);
  protected readonly i18n = inject(I18nService);

  protected readonly formattedScore = computed(() => {
    return this.engine.score().toString().padStart(6, '0');
  });

  protected readonly formattedHighScore = computed(() => {
    return this.engine.highScore().toString().padStart(6, '0');
  });

  protected readonly fuelColor = computed(() => {
    const f = this.engine.fuel();
    if (f > 50) return '#4ade80';
    if (f > 25) return '#facc15';
    return '#ef4444';
  });

  protected readonly isFuelCritical = computed(() => this.engine.fuel() < 20);
}
