import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@core/i18n/i18n.service';

export type CardGameVariant =
  'snake-card' | 'river-raid-card' | 'checkers-card' | 'space-invaders-card';

@Component({
  selector: 'app-card-game',
  imports: [RouterLink],
  templateUrl: './card-game.html',
  styleUrl: './card-game.scss',
})
export class CardGame {
  protected readonly i18n = inject(I18nService);
  public readonly routerLink = input<string | undefined>(undefined);
  public readonly icon = input<string>('');
  public readonly title = input<string>('');
  public readonly description = input<string>('');
  public readonly variant = input<CardGameVariant>('snake-card');
  public readonly disabled = input<boolean>(false);
}
