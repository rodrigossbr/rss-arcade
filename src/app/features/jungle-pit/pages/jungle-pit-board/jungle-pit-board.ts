import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  viewChild,
} from '@angular/core';
import { ArcadeBackButton } from '@app/shared';
import { I18nService } from '@core/i18n/i18n.service';
import { JunglePitConstants, JunglePitInputKey } from '../../models/jungle-pit.model';
import { JunglePitEngineService } from '../../services/engine/jungle-pit-engine.service';
import { JunglePitRendererService } from '../../services/renderer/jungle-pit-renderer.service';

@Component({
  selector: 'app-jungle-pit-board',
  imports: [ArcadeBackButton],
  templateUrl: './jungle-pit-board.html',
  styleUrl: './jungle-pit-board.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'engine.handleKeyDown($event)',
    '(window:keyup)': 'engine.handleKeyUp($event)',
  },
})
export class JunglePitBoard implements AfterViewInit, OnDestroy {
  protected readonly engine = inject(JunglePitEngineService);
  protected readonly i18n = inject(I18nService);
  private readonly renderer = inject(JunglePitRendererService);

  protected readonly canvasRef = viewChild<ElementRef<HTMLCanvasElement>>('gameCanvas');
  protected readonly canvasWidth = JunglePitConstants.WIDTH;
  protected readonly canvasHeight = JunglePitConstants.HEIGHT;
  protected readonly stageNumbers: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  protected readonly currentStageName = computed<string>(() => {
    const names = this.i18n.t().junglePit.stageNames;
    return names[this.engine.stageNumber() - 1] ?? '';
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
    this.engine.registerFrameCallback(null);
    this.engine.stopGame();
  }

  protected onControlPress(event: Event, key: JunglePitInputKey): void {
    event.preventDefault();
    this.engine.setVirtualInput(key, true);
  }

  protected onControlRelease(event: Event, key: JunglePitInputKey): void {
    event.preventDefault();
    this.engine.setVirtualInput(key, false);
  }
}
