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
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { RssMediaIfDirective } from '@rssbr/media-query';
import { TurboHorizonDifficultiesData } from '../../data/turbo-horizon-difficulties.data';
import { TurboHorizonStagesData } from '../../data/turbo-horizon-stages.data';
import { TurboHorizonDifficulty } from '../../models/difficulty.model';
import { TurboHorizonInputKey } from '../../models/input-key.model';
import { TurboHorizonConstants } from '../../models/turbo-constants.model';
import { TurboHorizonEngineService } from '../../services/engine/turbo-horizon-engine.service';
import { TurboHorizonRendererService } from '../../services/renderer/turbo-horizon-renderer.service';

@Component({
  selector: 'app-turbo-horizon-board',
  imports: [ArcadeBackButton, ArcadeTouchGamepad, RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './turbo-horizon-board.html',
  styleUrl: './turbo-horizon-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
  },
})
export class TurboHorizonBoard implements AfterViewInit, OnDestroy {
  protected readonly engine = inject(TurboHorizonEngineService);
  private readonly i18n = inject(RssI18nTranslateService);
  private readonly music = inject(ArcadeMusicService);
  private readonly renderer = inject(TurboHorizonRendererService);

  public constructor() {
    effect(() => {
      if (this.engine.status() === 'playing') {
        this.music.play('turbo-horizon', this.engine.stageNumber());
      } else {
        this.music.stop();
      }
    });
  }

  protected readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('gameCanvas');
  protected readonly canvasWidth = TurboHorizonConstants.WIDTH;
  protected readonly canvasHeight = TurboHorizonConstants.HEIGHT;
  protected readonly stageNumbers = TurboHorizonStagesData.STAGE_NUMBERS;
  protected readonly totalStages = TurboHorizonStagesData.TOTAL_STAGES;
  protected readonly difficulties: readonly {
    id: TurboHorizonDifficulty;
    labelKey: 'turboHorizon.easy' | 'turboHorizon.medium' | 'turboHorizon.hard';
  }[] = TurboHorizonDifficultiesData.DIFFICULTIES.map((item) => ({
    id: item.id,
    labelKey: `turboHorizon.${item.id}` as const,
  }));

  protected readonly currentStageName = computed(() =>
    this.i18n.t(`turboHorizon.stageNames.${this.engine.currentStage().nameKey}`),
  );

  protected readonly weatherLabel = computed(() =>
    this.i18n.t(`turboHorizon.weather.${this.engine.weather()}`),
  );

  protected readonly formattedSpeed = computed(() => Math.round(this.engine.speedKmh()));
  protected readonly formattedTime = computed(() =>
    Math.ceil(this.engine.timeRemaining()).toString().padStart(2, '0'),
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
    const keyMap: Partial<Record<ArcadeGamepadEvent['action'], TurboHorizonInputKey>> = {
      left: 'left',
      right: 'right',
      action: 'boost',
    };
    const mapped = keyMap[event.action];
    if (mapped) {
      this.engine.setVirtualInput(mapped, event.pressed);
    }
  }
}
