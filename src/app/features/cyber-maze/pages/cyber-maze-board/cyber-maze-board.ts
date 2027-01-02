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
import { CyberMazeDifficultiesData } from '../../data/cyber-maze-difficulties.data';
import { CyberMazeStagesData } from '../../data/cyber-maze-stages.data';
import { CyberMazeConstants } from '../../models/cyber-maze-constants.model';
import { CyberMazeDifficulty } from '../../models/difficulty.model';
import { CyberMazeDirection } from '../../models/direction.model';
import { CyberMazeEngineService } from '../../services/engine/cyber-maze-engine.service';
import { CyberMazeRendererService } from '../../services/renderer/cyber-maze-renderer.service';

@Component({
  selector: 'app-cyber-maze-board',
  imports: [ArcadeBackButton, ArcadeTouchGamepad, RssI18nTranslatePipe, RssMediaIfDirective],
  templateUrl: './cyber-maze-board.html',
  styleUrl: './cyber-maze-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
  },
})
export class CyberMazeBoard implements AfterViewInit, OnDestroy {
  protected readonly engine = inject(CyberMazeEngineService);
  private readonly i18n = inject(RssI18nTranslateService);
  private readonly music = inject(ArcadeMusicService);
  private readonly renderer = inject(CyberMazeRendererService);

  public constructor() {
    effect(() => {
      if (this.engine.status() === 'playing') {
        this.music.play('cyber-maze', this.engine.stageNumber());
      } else {
        this.music.stop();
      }
    });
  }

  protected readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('gameCanvas');
  protected readonly canvasWidth = CyberMazeConstants.WIDTH;
  protected readonly canvasHeight = CyberMazeConstants.HEIGHT;
  protected readonly stageNumbers = CyberMazeStagesData.STAGE_NUMBERS;
  protected readonly totalStages = CyberMazeStagesData.TOTAL_STAGES;
  protected readonly difficulties: readonly {
    id: CyberMazeDifficulty;
    labelKey: 'cyberMaze.easy' | 'cyberMaze.medium' | 'cyberMaze.hard';
  }[] = CyberMazeDifficultiesData.DIFFICULTIES.map((item) => ({
    id: item.id,
    labelKey: `cyberMaze.${item.id}` as const,
  }));

  protected readonly currentStageName = computed(() =>
    this.i18n.t(`cyberMaze.stageNames.${this.engine.currentStage().nameKey}`),
  );

  protected readonly powerSeconds = computed(() =>
    this.engine.frightenedRemaining() > 0
      ? `${Math.ceil(this.engine.frightenedRemaining())}s`
      : '—',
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
    if (!event.pressed) {
      return;
    }
    const map: Partial<Record<ArcadeGamepadEvent['action'], CyberMazeDirection>> = {
      up: 'up',
      down: 'down',
      left: 'left',
      right: 'right',
    };
    const mapped = map[event.action];
    if (mapped) {
      this.engine.setVirtualDirection(mapped);
    }
  }
}
