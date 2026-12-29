import { Component, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';

@Component({
  selector: 'app-river-raid-controls-hint',
  imports: [],
  templateUrl: './river-raid-controls-hint.html',
  styleUrl: './river-raid-controls-hint.scss',
})
export class RiverRaidControlsHint {
  protected readonly i18n = inject(I18nService);
}
