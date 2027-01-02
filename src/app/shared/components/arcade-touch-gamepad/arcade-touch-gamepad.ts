import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';
import { RssMediaFeature, RssMediaQueryService } from '@rssbr/media-query';
import {
  ArcadeGamepadAction,
  ArcadeGamepadEvent,
  ArcadeGamepadMode,
} from './models/arcade-gamepad-action.model';

@Component({
  selector: 'app-arcade-touch-gamepad',
  imports: [RssI18nTranslatePipe],
  templateUrl: './arcade-touch-gamepad.html',
  styleUrl: './arcade-touch-gamepad.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:blur)': 'releaseAll()',
  },
})
export class ArcadeTouchGamepad implements OnDestroy {
  public readonly mode = input.required<ArcadeGamepadMode>();
  public readonly actionLabel = input<string>('');
  public readonly secondaryLabel = input<string>('');
  public readonly secondaryActive = input<boolean>(false);
  public readonly showSecondary = input<boolean>(false);
  public readonly forceVisible = input<boolean>(false);

  public readonly controlChange = output<ArcadeGamepadEvent>();
  public readonly secondaryTap = output<void>();

  private readonly mediaQuery = inject(RssMediaQueryService);
  private readonly isTouchOrMobile = this.mediaQuery.matches([
    RssMediaFeature.Touch,
    RssMediaFeature.Mobile,
  ]);

  protected readonly isVisible = computed<boolean>(
    () => this.forceVisible() || this.isTouchOrMobile(),
  );
  protected readonly activeActions = signal<ReadonlySet<ArcadeGamepadAction>>(new Set());

  private readonly activePointers = new Map<number, ArcadeGamepadAction>();

  public ngOnDestroy(): void {
    this.releaseAll();
  }

  protected isActionActive(action: ArcadeGamepadAction): boolean {
    return this.activeActions().has(action);
  }

  protected onPress(event: PointerEvent, action: ArcadeGamepadAction): void {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement | null;
    try {
      target?.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events in unit tests or unsupported browsers
    }

    const prevAction = this.activePointers.get(event.pointerId);
    if (prevAction === action) {
      return;
    }
    if (prevAction) {
      this.releasePointer(event.pointerId);
    }

    const alreadyHeld = this.isActionHeld(action);
    this.activePointers.set(event.pointerId, action);
    this.syncActiveActions();
    if (!alreadyHeld) {
      this.controlChange.emit({ action, pressed: true });
    }
  }

  protected onRelease(event: PointerEvent): void {
    event.preventDefault();
    this.releasePointer(event.pointerId);
  }

  protected onSecondaryTap(event: PointerEvent): void {
    event.preventDefault();
    this.secondaryTap.emit();
  }

  protected onContextMenu(event: Event): void {
    event.preventDefault();
  }

  protected releaseAll(): void {
    if (this.activePointers.size === 0) {
      return;
    }
    const held = new Set<ArcadeGamepadAction>(this.activePointers.values());
    this.activePointers.clear();
    this.activeActions.set(new Set());
    for (const action of held) {
      this.controlChange.emit({ action, pressed: false });
    }
  }

  private releasePointer(pointerId: number): void {
    const action = this.activePointers.get(pointerId);
    if (!action) {
      return;
    }
    this.activePointers.delete(pointerId);
    this.syncActiveActions();
    if (!this.isActionHeld(action)) {
      this.controlChange.emit({ action, pressed: false });
    }
  }

  private isActionHeld(action: ArcadeGamepadAction): boolean {
    for (const held of this.activePointers.values()) {
      if (held === action) {
        return true;
      }
    }
    return false;
  }

  private syncActiveActions(): void {
    this.activeActions.set(new Set(this.activePointers.values()));
  }
}
