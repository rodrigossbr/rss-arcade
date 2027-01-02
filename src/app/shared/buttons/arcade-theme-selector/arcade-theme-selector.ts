import { AsyncPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { TooltipDirective } from '@app/shared';
import { ArcadeMusicService } from '@core/music/services/arcade-music.service';
import { ThemeEnum } from '@core/theme/models/theme-state.model';
import { ThemeService } from '@core/theme/services/theme/theme-service';
import { RssI18nTranslatePipe, RssI18nTranslateService } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-arcade-theme-selector',
  imports: [AsyncPipe, TooltipDirective, RssI18nTranslatePipe],
  templateUrl: './arcade-theme-selector.html',
  styleUrl: './arcade-theme-selector.scss',
})
export class ArcadeThemeSelector {
  private readonly themeService = inject(ThemeService);
  protected readonly music = inject(ArcadeMusicService);
  protected readonly i18n = inject(RssI18nTranslateService);

  protected readonly themes = computed(() => [
    { id: ThemeEnum.arcadeTheme, label: this.i18n.t('themeSelector.arcade'), color: '#0ea5e9' },
    { id: ThemeEnum.darkTheme, label: this.i18n.t('themeSelector.dark'), color: '#1d4ed8' },
    { id: ThemeEnum.lightTheme, label: this.i18n.t('themeSelector.light'), color: '#f3f6fb' },
  ]);

  protected readonly currentTheme$ = this.themeService.state$;

  protected select(themeId: ThemeEnum): void {
    this.themeService.setTheme(themeId);
  }

  protected toggleLanguage(): void {
    void this.i18n.toggleLang('pt', 'en');
  }

  protected toggleMusic(): void {
    this.music.toggleEnabled();
  }
}
