import { Component, computed, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';

import { TooltipDirective } from '@app/shared';
import { I18nService } from '@core/i18n/i18n.service';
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
  protected readonly i18n = inject(I18nService);

  protected readonly themes = computed(() => {
    const labels = this.i18n.t().themeSelector;
    return [
      { id: ThemeEnum.arcadeTheme, label: labels.arcade, color: '#0ea5e9' },
      { id: ThemeEnum.darkTheme, label: labels.dark, color: '#1d4ed8' },
      { id: ThemeEnum.lightTheme, label: labels.light, color: '#f3f6fb' },
    ];
  });

  protected readonly currentTheme$ = this.themeService.state$;

  protected select(themeId: ThemeEnum): void {
    this.themeService.setTheme(themeId);
  }
}
