import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type CardGameVariant =
  | 'snake-card'
  | 'river-strike-card'
  | 'checkers-card'
  | 'jungle-pit-card'
  | 'cave-rescue-card'
  | 'turbo-horizon-card'
  | 'cyber-maze-card'
  | 'space-invaders-card';

@Component({
  selector: 'app-card-game',
  imports: [RouterLink],
  templateUrl: './card-game.html',
  styleUrl: './card-game.scss',
})
export class CardGame {
  public readonly routerLink = input<string | undefined>(undefined);
  public readonly icon = input<string>('');
  public readonly title = input<string>('');
  public readonly description = input<string>('');
  public readonly badge = input<string>('');
  public readonly variant = input<CardGameVariant>('snake-card');
  public readonly disabled = input<boolean>(false);
}
