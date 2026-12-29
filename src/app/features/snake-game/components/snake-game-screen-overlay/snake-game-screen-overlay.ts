import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { I18nService } from '@core/i18n/i18n.service';
import { SnakeGameSettings } from '@feature/snake-game/components/snake-game-settings/snake-game-settings';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';

@Component({
  selector: 'app-snake-game-screen-overlay',
  imports: [SnakeGameSettings],
  templateUrl: './snake-game-screen-overlay.html',
  styleUrl: './snake-game-screen-overlay.scss',
})
export class SnakeGameScreenOverlay {
  protected readonly game = inject(SnakeGameEngineService);
  protected readonly i18n = inject(I18nService);

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
