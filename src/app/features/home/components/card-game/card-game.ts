import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type CardGameVariant = 'snake-card' | 'river-raid-card' | 'space-invaders-card';

@Component({
  selector: 'app-card-game',
  imports: [RouterLink, NgClass],
  templateUrl: './card-game.html',
  styleUrl: './card-game.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardGame {
  public readonly routerLink = input<string | undefined>(undefined);
  public readonly icon = input<string>('');
  public readonly title = input<string>('');
  public readonly description = input<string>('');
  public readonly variant = input<CardGameVariant>('snake-card');
  public readonly disabled = input<boolean>(false);
}
