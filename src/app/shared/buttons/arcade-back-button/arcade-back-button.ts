import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-arcade-back-button',
  imports: [RouterLink],
  templateUrl: './arcade-back-button.html',
  styleUrl: './arcade-back-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArcadeBackButton {
  public readonly backClick = output<void>();

  protected onBackClick(): void {
    this.backClick.emit();
  }
}
