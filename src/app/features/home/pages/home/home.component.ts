import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { CardGame, CardGameVariant } from '@feature/home/components/card-game/card-game';
import packageJson from '../../../../../../package.json';

interface CardGameDef {
  title: string;
  description: string;
  icon: string;
  variant: CardGameVariant;
  routerLink?: string;
}

@Component({
  selector: 'app-home',
  imports: [CardGame, NgOptimizedImage],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly appVersion = packageJson.version;
  protected readonly currentYear = new Date().getFullYear();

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
      title: 'Damas',
      description: 'Damas Brasileiras contra IA Minimax ou 2 jogadores!',
      icon: '♟️',
      variant: 'checkers-card',
      routerLink: '/checkers',
    },
    {
      title: 'Em Breve',
      description: 'Próximo lançamento: Tetris está em desenvolvimento!',
      icon: '🔒',
      variant: 'space-invaders-card',
    },
  ];
}
