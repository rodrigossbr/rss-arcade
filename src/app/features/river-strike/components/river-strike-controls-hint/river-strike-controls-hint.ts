import { Component } from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';

@Component({
  selector: 'app-river-strike-controls-hint',
  imports: [RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './river-strike-controls-hint.html',
  styleUrl: './river-strike-controls-hint.scss',
})
export class RiverStrikeControlsHint {}
