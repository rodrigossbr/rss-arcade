import { Component, effect, inject, OnDestroy, signal } from '@angular/core';
import { ArcadeBackButton, ArcadeGamepadEvent, ArcadeTouchGamepad } from '@app/shared';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { RiverStrikeEnemies } from '@feature/river-strike/components/river-strike-enemies/river-strike-enemies';
import { RiverStrikeHud } from '@feature/river-strike/components/river-strike-hud/river-strike-hud';
import { RiverStrikeOverlay } from '@feature/river-strike/components/river-strike-overlay/river-strike-overlay';
import { RiverStrikePlayerJet } from '@feature/river-strike/components/river-strike-player-jet/river-strike-player-jet';
import { RiverStrikeSlices } from '@feature/river-strike/components/river-strike-slices/river-strike-slices';
import { RiverStrikeEngineService } from '@feature/river-strike/services/river-strike-engine/river-strike-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaFeature, RssMediaQueryService } from '@rssbr/media-query';

@Component({
  selector: 'app-river-strike-board',
  imports: [
    RiverStrikeHud,
    ArcadeBackButton,
    ArcadeTouchGamepad,
    RiverStrikeEnemies,
    RiverStrikePlayerJet,
    RiverStrikeSlices,
    RiverStrikeOverlay,
    RssI18nTranslatePipe,
  ],
  templateUrl: './river-strike-board.html',
  styleUrl: './river-strike-board.scss',
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
    '(window:resize)': 'updateViewportScale()',
  },
})
export class RiverStrikeBoard implements OnDestroy {
  protected readonly engine = inject(RiverStrikeEngineService);
  private readonly music = inject(ArcadeMusicService);
  private readonly mediaQuery = inject(RssMediaQueryService);
  private readonly isTouchOrMobile = this.mediaQuery.matches([
    RssMediaFeature.Touch,
    RssMediaFeature.Mobile,
  ]);

  protected readonly viewportScale = signal<number>(1);

  public constructor() {
    this.updateViewportScale();
    effect(() => {
      this.mediaQuery.snapshot();
      this.updateViewportScale();
    });
    effect(() => {
      if (this.engine.status() === 'PLAYING') {
        this.music.play('river-strike', this.engine.stageNumber());
      } else {
        this.music.stop();
      }
    });
  }

  public ngOnDestroy(): void {
    this.music.stop();
    this.engine.stopGame();
  }

  protected onGamepadControl(event: ArcadeGamepadEvent): void {
    switch (event.action) {
      case 'left':
        this.engine.setVirtualInput('ArrowLeft', event.pressed);
        break;
      case 'right':
        this.engine.setVirtualInput('ArrowRight', event.pressed);
        break;
      case 'action':
        this.engine.setVirtualInput('Space', event.pressed);
        break;
    }
  }

  protected updateViewportScale(): void {
    if (typeof window === 'undefined') {
      return;
    }
    const availWidth = Math.max(260, window.innerWidth - 28);
    const reservedHeight = this.isTouchOrMobile() ? 205 : 88;
    const availHeight = Math.max(280, window.innerHeight - reservedHeight);
    const scale = Math.min(
      1,
      availWidth / this.engine.GAME_WIDTH,
      availHeight / this.engine.GAME_HEIGHT,
    );
    this.viewportScale.set(Number(scale.toFixed(3)));
  }
}
