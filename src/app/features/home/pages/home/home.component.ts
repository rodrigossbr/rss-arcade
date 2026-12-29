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
    return [
      {
        key: 'snake',
        title: cards.snakeTitle,
        description: cards.snakeDesc,
        icon: '🐍',
        variant: 'snake-card',
        routerLink: '/snake',
      },
      {
        key: 'river-raid',
        title: cards.riverTitle,
        description: cards.riverDesc,
        icon: '✈️',
        variant: 'river-raid-card',
        routerLink: '/river-raid',
      },
      {
        key: 'checkers',
        title: cards.checkersTitle,
        description: cards.checkersDesc,
        icon: '♟️',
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
