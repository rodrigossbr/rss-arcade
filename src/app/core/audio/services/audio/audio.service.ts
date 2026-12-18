import { computed, effect, inject, Injectable, OnDestroy } from '@angular/core';
import { AudioAction } from '../../models/audio-action.model';
import { AudioDefinitions } from '../../models/audio-definitions.model';
import { SynthSound } from '../../models/synth-sound.model';
import { AudioSettingsStore } from '../../stores/audio-settings/audio-settings.store';

@Injectable({
  providedIn: 'root',
})
export abstract class AudioService<T extends string> implements OnDestroy {
  private readonly store = inject(AudioSettingsStore);

  public readonly isMuted = computed(() => this.store.state().isMuted);

  private readonly sounds: Partial<Record<T, HTMLAudioElement>> = {};
  private readonly actions: Partial<Record<T, AudioAction<T>>> = {};
  private audioContext: AudioContext | null = null;

  protected constructor() {
    this.loadSounds();

    effect(() => {
      if (this.isMuted()) {
        this.stopAllSounds();
      }
    });
  }

  public audioDefinitions(): AudioDefinitions<T> {
    return { actions: [] };
  }

  public ngOnDestroy(): void {
    this.stopAllSounds();
    this.closeAudioContext();
  }

  public play(keyAction: T): void {
    if (this.isMuted() || typeof window === 'undefined') {
      return;
    }

    this.playAction(keyAction);
  }

  public stop(): void {
    this.stopAllSounds();
  }

  public toggleMute(): void {
    this.store.updatePartialState({ isMuted: !this.isMuted() });
  }

  protected playAction(keyAction: T): void {
    const action = this.actions[keyAction];
    if (!action) {
      return;
    }

    if ('path' in action) {
      const sound = this.sounds[keyAction];
      if (sound) {
        sound.currentTime = 0;
        const playResult: Promise<void> | undefined = sound.play();
        playResult?.catch(() => {
          // Ignora bloqueio de autoplay do navegador até a primeira interação do usuário
        });
      }
      return;
    }

    this.playSynth(action.synth);
  }

  protected playSynth(sound: SynthSound): void {
    const context = this.getOrCreateAudioContext();
    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      void context.resume().catch(() => undefined);
    }

    sound.tones?.forEach((tone) => {
      const start = context.currentTime + (tone.delay ?? 0);
      const end = start + tone.duration;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.frequency, start);
      if (tone.endFrequency !== undefined) {
        oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, end);
      }

      gain.gain.setValueAtTime(tone.volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, end);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(end);
    });

    if (sound.noise) {
      const { duration, volume, filterFrequency, endFilterFrequency } = sound.noise;
      const start = context.currentTime;
      const end = start + duration;
      const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
      const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let index = 0; index < sampleCount; index++) {
        data[index] = Math.random() * 2 - 1;
      }

      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFrequency, start);
      if (endFilterFrequency !== undefined) {
        filter.frequency.exponentialRampToValueAtTime(endFilterFrequency, end);
      }

      const gain = context.createGain();
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, end);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      source.start(start);
      source.stop(end);
    }
  }

  protected stopAllSounds(): void {
    Object.values<HTMLAudioElement | undefined>(this.sounds).forEach((sound) => {
      if (sound) {
        sound.pause();
        sound.currentTime = 0;
      }
    });
  }

  private loadSounds(): void {
    const { actions } = this.audioDefinitions();

    actions.forEach((action) => {
      this.actions[action.action] = action;
      if (!('path' in action) || typeof window === 'undefined' || typeof Audio === 'undefined') {
        return;
      }

      const audio = new Audio(action.path);
      audio.volume = action.volume;
      this.sounds[action.action] = audio;
    });
  }

  private getOrCreateAudioContext(): AudioContext | null {
    if (this.audioContext) {
      return this.audioContext;
    }

    if (typeof window === 'undefined') {
      return null;
    }

    const AudioCtxCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtxCtor) {
      return null;
    }

    try {
      this.audioContext = new AudioCtxCtor();
      return this.audioContext;
    } catch {
      return null;
    }
  }

  private closeAudioContext(): void {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      void this.audioContext.close().catch(() => undefined);
    }
    this.audioContext = null;
  }
}
