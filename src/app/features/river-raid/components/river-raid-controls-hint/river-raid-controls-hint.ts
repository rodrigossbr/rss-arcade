import { Component } from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';

@Component({
  selector: 'app-river-raid-controls-hint',
  imports: [RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './river-raid-controls-hint.html',
  styleUrl: './river-raid-controls-hint.scss',
})
export class RiverRaidControlsHint {}
