import { Component } from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-checkers-controls-hint',
  imports: [RssI18nTranslatePipe],
  templateUrl: './checkers-controls-hint.html',
  styleUrl: './checkers-controls-hint.scss',
})
export class CheckersControlsHint {}
