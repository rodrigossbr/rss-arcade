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
import { CaveRescueDifficultiesData } from '../../data/cave-rescue-difficulties.data';
import { CaveRescueStagesData } from '../../data/cave-rescue-stages.data';
import { CaveRescueConstants } from '../../models/cave-constants.model';
import { CaveRescueDifficulty } from '../../models/difficulty.model';
import { CaveRescueInputKey } from '../../models/input-key.model';
import { CaveRescueEngineService } from '../../services/engine/cave-rescue-engine.service';
import { CaveRescueRendererService } from '../../services/renderer/cave-rescue-renderer.service';

@Component({
  selector: 'app-cave-rescue-board',
  imports: [ArcadeBackButton, ArcadeTouchGamepad, RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './cave-rescue-board.html',
  styleUrl: './cave-rescue-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
  },
})
export class CaveRescueBoard implements AfterViewInit, OnDestroy {
  protected readonly engine = inject(CaveRescueEngineService);
  private readonly i18n = inject(RssI18nTranslateService);
  private readonly music = inject(ArcadeMusicService);
  private readonly renderer = inject(CaveRescueRendererService);

  public constructor() {
    effect(() => {
      if (this.engine.status() === 'playing') {
        this.music.play('cave-rescue', this.engine.stageNumber());
      } else {
        this.music.stop();
      }
    });
  }

  protected readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('gameCanvas');
  protected readonly canvasWidth = CaveRescueConstants.WIDTH;
  protected readonly canvasHeight = CaveRescueConstants.HEIGHT;
  protected readonly stageNumbers = CaveRescueStagesData.STAGE_NUMBERS;
  protected readonly totalStages = CaveRescueStagesData.TOTAL_STAGES;
  protected readonly difficulties: readonly {
    id: CaveRescueDifficulty;
    labelKey: 'caveRescue.easy' | 'caveRescue.medium' | 'caveRescue.hard';
  }[] = CaveRescueDifficultiesData.DIFFICULTIES.map((item) => ({
    id: item.id,
    labelKey: `caveRescue.${item.id}` as const,
  }));

  protected readonly currentStageName = computed(() =>
    this.i18n.t(`caveRescue.stageNames.${this.engine.currentStage().nameKey}`),
  );

  protected readonly powerPercent = computed(() => Math.round(this.engine.power()));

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
    const keyMap: Partial<Record<ArcadeGamepadEvent['action'], CaveRescueInputKey>> = {
      left: 'left',
      right: 'right',
      up: 'up',
      down: 'down',
      action: 'laser',
    };
    const mapped = keyMap[event.action];
    if (mapped) {
      this.engine.setVirtualInput(mapped, event.pressed);
    }
  }
}
