import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { CardGame, CardGameVariant } from '@feature/home/components/card-game/card-game';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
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
  imports: [CardGame, NgOptimizedImage, RssI18nTranslatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly i18n = inject(RssI18nTranslateService);
  protected readonly appVersion = packageJson.version;
  protected readonly currentYear = new Date().getFullYear();

  protected readonly cardsGames = computed<readonly CardGameDef[]>(() => {
    const isPt = this.i18n.lang() === 'pt';
    return [
      {
        key: 'snake',
        title: this.i18n.t('home.cards.snakeTitle'),
        description: this.i18n.t('home.cards.snakeDesc'),
        icon: '🐍',
        badge: 'CLASSIC',
        variant: 'snake-card',
        routerLink: '/snake',
      },
      {
        key: 'river-strike',
        title: this.i18n.t('home.cards.riverStrikeTitle'),
        description: this.i18n.t('home.cards.riverStrikeDesc'),
        icon: '✈️',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'river-strike-card',
        routerLink: '/river-strike',
      },
      {
        key: 'jungle-pit',
        title: this.i18n.t('home.cards.junglePitTitle'),
        description: this.i18n.t('home.cards.junglePitDesc'),
        icon: '🌴',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'jungle-pit-card',
        routerLink: '/jungle-pit',
      },
      {
        key: 'cave-rescue',
        title: this.i18n.t('home.cards.caveRescueTitle'),
        description: this.i18n.t('home.cards.caveRescueDesc'),
        icon: '⛑️',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'cave-rescue-card',
        routerLink: '/cave-rescue',
      },
      {
        key: 'turbo-horizon',
        title: this.i18n.t('home.cards.turboHorizonTitle'),
        description: this.i18n.t('home.cards.turboHorizonDesc'),
        icon: '🏎️',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'turbo-horizon-card',
        routerLink: '/turbo-horizon',
      },
      {
        key: 'cyber-maze',
        title: this.i18n.t('home.cards.cyberMazeTitle'),
        description: this.i18n.t('home.cards.cyberMazeDesc'),
        icon: '👾',
        badge: isPt ? '10 FASES' : '10 STAGES',
        variant: 'cyber-maze-card',
        routerLink: '/cyber-maze',
      },
      {
        key: 'checkers',
        title: this.i18n.t('home.cards.checkersTitle'),
        description: this.i18n.t('home.cards.checkersDesc'),
        icon: '♟️',
        badge: isPt ? 'IA MINIMAX' : 'MINIMAX AI',
        variant: 'checkers-card',
        routerLink: '/checkers',
      },
      {
        key: 'upcoming',
        title: this.i18n.t('home.cards.upcomingTitle'),
        description: this.i18n.t('home.cards.upcomingDesc'),
        icon: '🔒',
        variant: 'space-invaders-card',
      },
    ];
  });
}
