import { Component, computed, ElementRef, inject, ViewChild } from '@angular/core';
import { RiverStrikeControlsHint } from '@feature/river-strike/components/river-strike-controls-hint/river-strike-controls-hint';
import { RiverStrikeDifficultiesData } from '@feature/river-strike/data/river-strike-difficulties.data';
import { RiverStrikeStagesData } from '@feature/river-strike/data/river-strike-stages.data';
import { RiverStrikeDifficulty } from '@feature/river-strike/models/difficulty.model';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-river-strike-overlay',
  imports: [RiverStrikeControlsHint, RssI18nTranslatePipe],
  templateUrl: './river-strike-overlay.html',
  styleUrl: './river-strike-overlay.scss',
})
export class RiverStrikeOverlay {
  protected readonly engine = inject(RiverStrikeEngineService);
  private readonly i18n = inject(RssI18nTranslateService);
  protected readonly stageNumbers = RiverStrikeStagesData.STAGE_NUMBERS;
  protected readonly difficulties: readonly {
    id: RiverStrikeDifficulty;
    labelKey: 'riverStrike.easy' | 'riverStrike.medium' | 'riverStrike.hard';
  }[] = RiverStrikeDifficultiesData.DIFFICULTIES.map((item) => ({
    id: item.id,
    labelKey: `riverStrike.${item.id}` as const,
  }));

  protected readonly currentStageName = computed(() =>
    this.i18n.t(`riverStrike.stageNames.${this.engine.currentStage().nameKey}`),
  );

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
