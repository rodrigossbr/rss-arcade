import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';

import { TooltipDirective } from '@app/shared';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme/theme-service';

@Component({
  selector: 'app-arcade-theme-selector',
  imports: [AsyncPipe, TooltipDirective],
  templateUrl: './arcade-theme-selector.html',
  styleUrl: './arcade-theme-selector.scss',
})
export class ArcadeThemeSelector {
  private readonly themeService = inject(ThemeService);

  protected readonly themes = [
    { id: ThemeEnum.arcadeTheme, label: 'Modo Arcade', color: '#0ea5e9' },
    { id: ThemeEnum.darkTheme, label: 'Modo Escuro', color: '#1d4ed8' },
    { id: ThemeEnum.lightTheme, label: 'Modo Claro', color: '#f3f6fb' },
  ];

  protected readonly currentTheme$ = this.themeService.state$;

  protected select(themeId: ThemeEnum): void {
    this.themeService.setTheme(themeId);
  }
}
