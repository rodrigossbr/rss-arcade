import { Component, effect, inject, OnDestroy, signal } from '@angular/core';
import { ArcadeBackButton, ArcadeGamepadEvent, ArcadeTouchGamepad } from '@app/shared';
import { RiverRaidEnemies } from '@feature/river-raid/components/river-raid-enemies/river-raid-enemies';
import { RiverRaidHud } from '@feature/river-raid/components/river-raid-hud/river-raid-hud';
import { RiverRaidOverlay } from '@feature/river-raid/components/river-raid-overlay/river-raid-overlay';
import { RiverRaidPlayerJet } from '@feature/river-raid/components/river-raid-player-jet/river-raid-player-jet';
import { RiverRaidSlices } from '@feature/river-raid/components/river-raid-slices/river-raid-slices';
import { RiverRaidEngineService } from '@feature/river-raid/services/river-raid-engine/river-raid-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaFeature, RssMediaQueryService } from '@rssbr/media-query';

@Component({
  selector: 'app-river-raid-board',
  imports: [
    RiverRaidHud,
    ArcadeBackButton,
    ArcadeTouchGamepad,
    RiverRaidEnemies,
    RiverRaidPlayerJet,
    RiverRaidSlices,
    RiverRaidOverlay,
    RssI18nTranslatePipe,
  ],
  templateUrl: './river-raid-board.html',
  styleUrl: './river-raid-board.scss',
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
    '(window:resize)': 'updateViewportScale()',
  },
})
export class RiverRaidBoard implements OnDestroy {
  protected readonly engine = inject(RiverRaidEngineService);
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
  }

  public ngOnDestroy(): void {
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
