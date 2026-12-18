import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { ThemeEnum, ThemeState } from '../../models/theme-state.model';

const ALL_THEMES = Object.values(ThemeEnum);

@Injectable({
  providedIn: 'root',
})
export class ThemeService extends StateStoreService<ThemeState> {
  private readonly document = inject(DOCUMENT);

  public constructor() {
    super('rss-arcade', 'theme-config', { storage: 'local', ttlMs: null, syncTabs: true });

    effect(() => {
      this.applyTheme(this.state().current);
    });
  }

  public override initialState(): ThemeState {
    return {
      current: ThemeEnum.arcadeTheme,
    };
  }

  public setTheme(theme: ThemeEnum): void {
    this.updatePartialState({ current: theme });
    this.applyTheme(theme);
  }

  private applyTheme(theme: ThemeEnum): void {
    this.document.body.classList.remove(...ALL_THEMES);
    this.document.body.classList.add(theme);
  }
}
