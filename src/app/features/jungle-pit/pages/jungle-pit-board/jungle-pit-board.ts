import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  OnDestroy,
  viewChild,
} from '@angular/core';
import { ArcadeBackButton, ArcadeGamepadEvent, ArcadeTouchGamepad } from '@app/shared';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { RssI18nKey, RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';
import { JunglePitDifficultiesData } from '../../data/jungle-pit-difficulties.data';
import { JunglePitDifficulty } from '../../models/difficulty.model';
import { JunglePitConstants, JunglePitInputKey } from '../../models/jungle-pit.model';
import { JunglePitEngineService } from '../../services/engine/jungle-pit-engine.service';
import { JunglePitRendererService } from '../../services/renderer/jungle-pit-renderer.service';

@Component({
  selector: 'app-jungle-pit-board',
  imports: [ArcadeBackButton, ArcadeTouchGamepad, RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './jungle-pit-board.html',
  styleUrl: './jungle-pit-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
  },
})
export class JunglePitBoard implements AfterViewInit, OnDestroy {
  private static readonly STAGE_NAME_KEYS: readonly RssI18nKey[] = [
    'junglePit.stageNames.s1',
    'junglePit.stageNames.s2',
    'junglePit.stageNames.s3',
    'junglePit.stageNames.s4',
    'junglePit.stageNames.s5',
    'junglePit.stageNames.s6',
    'junglePit.stageNames.s7',
    'junglePit.stageNames.s8',
    'junglePit.stageNames.s9',
    'junglePit.stageNames.s10',
  ];

  protected readonly engine = inject(JunglePitEngineService);
  protected readonly i18n = inject(RssI18nTranslateService);
  private readonly music = inject(ArcadeMusicService);
  private readonly renderer = inject(JunglePitRendererService);

  public constructor() {
    effect(() => {
      if (this.engine.status() === 'playing') {
        this.music.play('jungle-pit', this.engine.stageNumber());
      } else {
        this.music.stop();
      }
    });
  }

  protected readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('gameCanvas');
  protected readonly canvasWidth = JunglePitConstants.WIDTH;
  protected readonly canvasHeight = JunglePitConstants.HEIGHT;
  protected readonly stageNumbers: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  protected readonly difficulties: readonly {
    id: JunglePitDifficulty;
    labelKey: 'junglePit.easy' | 'junglePit.medium' | 'junglePit.hard';
  }[] = JunglePitDifficultiesData.DIFFICULTIES.map((item) => ({
    id: item.id,
    labelKey: `junglePit.${item.id}` as const,
  }));

  protected readonly currentStageName = computed<string>(() => {
    const key = JunglePitBoard.STAGE_NAME_KEYS[this.engine.stageNumber() - 1];
    return key ? this.i18n.t(key) : '';
  });

  protected readonly formattedTime = computed<string>(() => {
    const secs = Math.ceil(this.engine.timeRemaining());
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  });

  protected readonly livesArray = computed<readonly number[]>(() =>
    Array.from({ length: Math.max(0, this.engine.lives()) }, (_, idx) => idx),
  );

  public ngAfterViewInit(): void {
    const canvas = this.canvasRef()?.nativeElement;
    const ctx = canvas?.getContext('2d') ?? null;
    if (!ctx) {
      return;
    }

    this.engine.registerFrameCallback((snapshot) => {
      this.renderer.render(ctx, snapshot);
    });
  }

  public ngOnDestroy(): void {
    this.music.stop();
    this.engine.registerFrameCallback(null);
    this.engine.stopGame();
  }

  protected onGamepadControl(event: ArcadeGamepadEvent): void {
    const keyMap: Partial<Record<ArcadeGamepadEvent['action'], JunglePitInputKey>> = {
      left: 'left',
      right: 'right',
      up: 'up',
      down: 'down',
      action: 'jump',
    };
    const mapped = keyMap[event.action];
    if (mapped) {
      this.engine.setVirtualInput(mapped, event.pressed);
    }
  }
}
