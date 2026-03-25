import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardGame, CardGameVariant } from '@feature/home/components/card-game/card-game';

interface CardGameDef {
  title: string;
  description: string;
  icon: string;
  variant: CardGameVariant;
  routerLink?: string;
}

@Component({
  selector: 'app-home',
  imports: [CardGame],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly cardsGames: CardGameDef[] = [
    {
      title: 'Snake Game',
      description: 'O clássico. Coma, cresça e sobreviva!',
      icon: '🐍',
      variant: 'snake-card',
      routerLink: '/snake',
    },
    {
      title: 'River Raid Game',
      description: 'O clássico de aviões do Atari!',
      icon: '✈️',
      variant: 'river-raid-card',
      routerLink: '/river-raid',
    },
    {
      title: 'Em Breve',
      description: 'Novos jogos estão sendo desenvolvidos.',
      icon: '🔒',
      variant: 'space-invaders-card',
    },
  ];
}
