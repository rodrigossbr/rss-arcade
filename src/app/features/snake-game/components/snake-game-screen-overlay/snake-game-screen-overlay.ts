import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { SnakeGameSettings } from '@feature/snake-game/components/snake-game-settings/snake-game-settings';
import { SnakeGameEngineService } from '@feature/snake-game/services/snake-game-engine/snake-game-engine.service';
import { RssI18nTranslatePipe } from '@rssbr/i18n-translate';

@Component({
  selector: 'app-snake-game-screen-overlay',
  imports: [SnakeGameSettings, RssI18nTranslatePipe],
  templateUrl: './snake-game-screen-overlay.html',
  styleUrl: './snake-game-screen-overlay.scss',
})
export class SnakeGameScreenOverlay {
  protected readonly game = inject(SnakeGameEngineService);

  @ViewChild('btnAction')
  protected set focusBtn(btn: ElementRef<HTMLButtonElement> | undefined) {
    if (btn) {
      btn.nativeElement.focus();
    }
  }
}
