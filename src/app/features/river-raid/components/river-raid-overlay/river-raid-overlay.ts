import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { RiverRaidControlsHint } from '@feature/river-raid/components/river-raid-controls-hint/river-raid-controls-hint';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-overlay',
  imports: [RiverRaidControlsHint],
  templateUrl: './river-raid-overlay.html',
  styleUrl: './river-raid-overlay.scss',
})
export class RiverRaidOverlay {
  protected readonly engine = inject(RiverRaidEngineService);
  protected readonly i18n = inject(I18nService);

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
