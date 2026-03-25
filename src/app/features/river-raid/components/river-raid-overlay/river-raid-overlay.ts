import { ChangeDetectionStrategy, Component, ElementRef, inject, ViewChild } from '@angular/core';
import { RiverRaidControlsHint } from '@feature/river-raid/components/river-raid-controls-hint/river-raid-controls-hint';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine.service';

@Component({
  selector: 'app-river-raid-overlay',
  imports: [RiverRaidControlsHint],
  templateUrl: './river-raid-overlay.html',
  styleUrl: './river-raid-overlay.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
