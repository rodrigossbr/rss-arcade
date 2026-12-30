import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { CardGame, CardGameVariant } from '@feature/home/components/card-game/card-game';
import packageJson from '../../../../../../package.json';

interface CardGameDef {
  key: string;
  title: string;
  description: string;
  icon: string;
  badge?: string;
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
  protected readonly i18n = inject(I18nService);
  protected readonly appVersion = packageJson.version;
  protected readonly currentYear = new Date().getFullYear();

  protected readonly cardsGames = computed<readonly CardGameDef[]>(() => {
    const cards = this.i18n.t().home.cards;
    const isPt = this.i18n.isPt();
    return [
      {
        key: 'snake',
        title: cards.snakeTitle,
        description: cards.snakeDesc,
        icon: '🐍',
        badge: 'CLASSIC',
        variant: 'snake-card',
        routerLink: '/snake',
      },
      {
        key: 'river-raid',
        title: cards.riverTitle,
        description: cards.riverDesc,
        icon: '✈️',
        badge: 'ATARI',
        variant: 'river-raid-card',
        routerLink: '/river-raid',
      },
      {
        key: 'jungle-pit',
        title: cards.junglePitTitle,
        description: cards.junglePitDesc,
        icon: '🌴',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'jungle-pit-card',
        routerLink: '/jungle-pit',
      },
      {
        key: 'checkers',
        title: cards.checkersTitle,
        description: cards.checkersDesc,
        icon: '♟️',
        badge: isPt ? 'IA MINIMAX' : 'MINIMAX AI',
        variant: 'checkers-card',
        routerLink: '/checkers',
      },
      {
        key: 'upcoming',
        title: cards.upcomingTitle,
        description: cards.upcomingDesc,
        icon: '🔒',
        variant: 'space-invaders-card',
      },
    ];
  });
}
