import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, OnDestroy, PLATFORM_ID, signal } from '@angular/core';
import { ArcadeMusicTracksData } from '../data/arcade-music-tracks.data';
import { ArcadeMusicGameId } from '../models/music-game-id.model';
import { ArcadeMusicTrack } from '../models/music-track.model';
import { ArcadeMusicSettingsStore } from '../stores/arcade-music-settings.store';

@Injectable({
  providedIn: 'root',
})
export class ArcadeMusicService implements OnDestroy {
  private readonly store = inject(ArcadeMusicSettingsStore);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public readonly enabled = computed<boolean>(() => this.store.state().enabled);
  public readonly currentGame = signal<ArcadeMusicGameId | null>(null);
  public readonly currentStage = signal<number>(1);

  private activeRequest: { gameId: ArcadeMusicGameId; stageNumber: number } | null = null;
  private stepTimer: ReturnType<typeof setInterval> | null = null;
  private stepIndex = 0;
  private audioCtx: AudioContext | null = null;

  public ngOnDestroy(): void {
    this.stopTimer();
    this.closeContext();
  }

  public play(gameId: ArcadeMusicGameId, stageNumber = 1): void {
    const stage = Math.max(1, Math.min(10, Math.floor(stageNumber)));
    const sameTrack =
      this.activeRequest?.gameId === gameId && this.activeRequest?.stageNumber === stage;

    this.activeRequest = { gameId, stageNumber: stage };
    this.currentGame.set(gameId);
    this.currentStage.set(stage);

    if (!this.enabled()) {
      this.stopTimer();
      return;
    }

    if (sameTrack && this.stepTimer !== null) {
      return;
    }

    this.startTrack(ArcadeMusicTracksData.getTrack(gameId, stage));
  }

  public stop(): void {
    this.activeRequest = null;
    this.stopTimer();
    this.currentGame.set(null);
  }

  public toggleEnabled(): void {
    const next = !this.enabled();
    this.store.updatePartialState({ enabled: next });

    if (!next) {
      this.stopTimer();
    } else if (this.activeRequest) {
      this.startTrack(
        ArcadeMusicTracksData.getTrack(this.activeRequest.gameId, this.activeRequest.stageNumber),
      );
    }
  }

  private startTrack(track: ArcadeMusicTrack): void {
    this.stopTimer();
    this.stepIndex = 0;

    if (!this.isBrowser) {
      return;
    }

    const stepMs = Math.max(85, Math.round((60 / track.tempoBpm) * 500));
    this.stepTimer = setInterval(() => {
      if (!this.enabled() || !this.activeRequest) {
        this.stopTimer();
        return;
      }
      this.playStep(track, this.stepIndex);
      this.stepIndex = (this.stepIndex + 1) % track.leadNotes.length;
    }, stepMs);
  }

  private stopTimer(): void {
    if (this.stepTimer !== null) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.isBrowser || typeof window === 'undefined') {
      return null;
    }
    try {
      const win = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = win.AudioContext ?? win.webkitAudioContext;
      if (!Ctor) {
        return null;
      }
      this.audioCtx = this.audioCtx ?? new Ctor();
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume().catch(() => undefined);
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  private playStep(track: ArcadeMusicTrack, idx: number): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    const noteDuration = Math.max(0.08, (60 / track.tempoBpm) * 0.44);
    const leadMidi = track.leadNotes[idx];
    const bassMidi = track.bassNotes[idx];

    if (leadMidi > 0) {
      this.triggerNote(ctx, leadMidi, track.leadWave, noteDuration, track.volume);
    }
    if (bassMidi > 0) {
      this.triggerNote(ctx, bassMidi, track.bassWave, noteDuration * 1.15, track.volume * 0.72);
    }
  }

  private triggerNote(
    ctx: AudioContext,
    midi: number,
    wave: OscillatorType,
    durationSec: number,
    volume: number,
  ): void {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = 440 * Math.pow(2, (midi - 69) / 12);

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore Web Audio errors in restricted environments
    }
  }

  private closeContext(): void {
    if (this.audioCtx) {
      try {
        void this.audioCtx.close().catch(() => undefined);
      } catch {
        // Ignore close errors
      }
      this.audioCtx = null;
    }
  }
}
