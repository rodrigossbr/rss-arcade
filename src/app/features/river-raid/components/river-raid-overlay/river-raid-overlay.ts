import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { RiverRaidControlsHint } from '@feature/river-raid/components/river-raid-controls-hint/river-raid-controls-hint';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-river-raid-overlay',
  imports: [RiverRaidControlsHint, RssI18nTranslatePipe],
  templateUrl: './river-raid-overlay.html',
  styleUrl: './river-raid-overlay.scss',
})
export class RiverRaidOverlay {
  protected readonly engine = inject(RiverRaidEngineService);

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
