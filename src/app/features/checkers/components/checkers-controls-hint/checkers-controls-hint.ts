import { Component } from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';

@Component({
  selector: 'app-checkers-controls-hint',
  imports: [RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './checkers-controls-hint.html',
  styleUrl: './checkers-controls-hint.scss',
})
export class CheckersControlsHint {}
