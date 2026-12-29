import { Component, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';

@Component({
  selector: 'app-checkers-controls-hint',
  imports: [],
  templateUrl: './checkers-controls-hint.html',
  styleUrl: './checkers-controls-hint.scss',
})
export class CheckersControlsHint {
  protected readonly i18n = inject(I18nService);
}
