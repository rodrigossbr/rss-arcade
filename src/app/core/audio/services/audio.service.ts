import { computed, effect, inject, Injectable, OnDestroy } from '@angular/core';
import { AudioDefinitions } from '../models/audio-definitions.model';
import { AudioSettingsStore } from '../stores/audio-settings.store';

@Injectable({
  providedIn: 'root',
})
export abstract class AudioService<T extends string> implements OnDestroy {
  private readonly store = inject(AudioSettingsStore);

  protected readonly isMutedSignal = computed(() => this.store.state().isMuted);

  private readonly sounds: Partial<Record<T, HTMLAudioElement>> = {};

  protected constructor() {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      this.loadSounds();
    }

    effect(() => {
      if (this.isMutedSignal()) {
        this.stopAllSounds();
      }
    });
  }

  public abstract audioDefinitions(): AudioDefinitions<T>;

  public ngOnDestroy(): void {
    this.stopAllSounds();
  }

  public play(keyAction: T): void {
    if (this.isMutedSignal() || typeof window === 'undefined') {
      return;
    }

    const sound = this.sounds[keyAction];
    if (sound) {
      sound.currentTime = 0;
      const playResult: Promise<void> | undefined = sound.play();
      playResult?.catch(() => {
        // Ignora bloqueio de autoplay do navegador até a primeira interação do usuário
      });
    }
  }

  public stop(): void {
    this.stopAllSounds();
  }

  public toggleMute(): void {
    this.store.updatePartialState({ isMuted: !this.isMutedSignal() });
  }

  public get isMuted(): boolean {
    return this.isMutedSignal();
  }

  private loadSounds(): void {
    const { actions } = this.audioDefinitions();

    actions.forEach((action) => {
      const audio = new Audio(action.path);
      audio.volume = action.volume;
      this.sounds[action.action] = audio;
    });
  }

  private stopAllSounds(): void {
    Object.values<HTMLAudioElement | undefined>(this.sounds).forEach((sound) => {
      if (sound) {
        sound.pause();
        sound.currentTime = 0;
      }
    });
  }
}
