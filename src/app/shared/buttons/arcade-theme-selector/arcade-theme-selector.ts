import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TooltipDirective } from '@app/shared';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme-service';

@Component({
  selector: 'app-arcade-theme-selector',
  imports: [AsyncPipe, TooltipDirective],
  templateUrl: './arcade-theme-selector.html',
  styleUrl: './arcade-theme-selector.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArcadeThemeSelector {
  private readonly themeService = inject(ThemeService);

  protected readonly themes = [
    { id: ThemeEnum.arcadeTheme, label: 'Modo Arcade', color: '#ff0055' },
    { id: ThemeEnum.darkTheme, label: 'Modo Escuro', color: '#3f51b5' },
    { id: ThemeEnum.lightTheme, label: 'Modo Claro', color: '#ffffff' },
  ];

  protected readonly currentTheme$ = this.themeService.state$;

  protected select(themeId: ThemeEnum): void {
    this.themeService.setTheme(themeId);
  }
}
