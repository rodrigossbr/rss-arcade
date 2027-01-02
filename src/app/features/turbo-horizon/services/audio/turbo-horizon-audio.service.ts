import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type TurboHorizonSoundAction =
  'overtake' | 'crash' | 'boost' | 'stageClear' | 'victory' | 'gameOver' | 'lowTime';

@Injectable({
  providedIn: 'root',
})
export class TurboHorizonAudioService extends AudioService<TurboHorizonSoundAction> {
  private engineCtx: AudioContext | null = null;
  private engineMainOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  public constructor() {
    super();
  }

  public startEngine(): void {
    if (this.isMuted() || typeof window === 'undefined' || this.engineMainOsc) {
      return;
    }

    try {
      const win = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = win.AudioContext ?? win.webkitAudioContext;
      if (!Ctor) {
        return;
      }

      this.engineCtx = this.engineCtx ?? new Ctor();
      if (this.engineCtx.state === 'suspended') {
        void this.engineCtx.resume().catch(() => undefined);
      }

      const mainOsc = this.engineCtx.createOscillator();
      const subOsc = this.engineCtx.createOscillator();
      const filter = this.engineCtx.createBiquadFilter();
      const gain = this.engineCtx.createGain();

      mainOsc.type = 'sawtooth';
      subOsc.type = 'triangle';
      mainOsc.frequency.value = 68;
      subOsc.frequency.value = 34;

      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 2.4;

      gain.gain.value = 0.045;

      mainOsc.connect(filter);
      subOsc.connect(filter);
      filter.connect(gain);
      gain.connect(this.engineCtx.destination);

      mainOsc.start();
      subOsc.start();

      this.engineMainOsc = mainOsc;
      this.engineSubOsc = subOsc;
      this.engineFilter = filter;
      this.engineGain = gain;
    } catch {
      this.stopEngine();
    }
  }

  public updateEngine(speedKmh: number, boosting: boolean, offRoad: boolean): void {
    if (
      !this.engineCtx ||
      !this.engineMainOsc ||
      !this.engineSubOsc ||
      !this.engineFilter ||
      !this.engineGain
    ) {
      return;
    }

    const now = this.engineCtx.currentTime;
    if (this.isMuted()) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const ratio = Math.max(0, Math.min(1, speedKmh / 330));
    const targetFreq = 48 + ratio * 115 + (boosting ? 24 : 0);
    const targetCutoff = 260 + ratio * 680 + (offRoad ? 220 : 0);
    const targetGain = 0.032 + ratio * 0.024 + (boosting ? 0.01 : 0);

    this.engineMainOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.engineSubOsc.frequency.setTargetAtTime(targetFreq * 0.5, now, 0.06);
    this.engineFilter.frequency.setTargetAtTime(targetCutoff, now, 0.06);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
  }

  public stopEngine(): void {
    try {
      this.engineMainOsc?.stop();
      this.engineSubOsc?.stop();
      this.engineMainOsc?.disconnect();
      this.engineSubOsc?.disconnect();
      this.engineFilter?.disconnect();
      this.engineGain?.disconnect();
    } catch {
      // Ignore already-stopped nodes in tests/browsers
    }
    this.engineMainOsc = null;
    this.engineSubOsc = null;
    this.engineFilter = null;
    this.engineGain = null;
  }

  public override toggleMute(): void {
    super.toggleMute();
    if (this.isMuted()) {
      this.stopEngine();
    }
  }

  public override audioDefinitions(): AudioDefinitions<TurboHorizonSoundAction> {
    return {
      actions: [
        {
          action: 'overtake',
          throttleMs: 90,
          synth: {
            tones: [
              { type: 'triangle', frequency: 520, endFrequency: 780, duration: 0.08, volume: 0.16 },
            ],
          },
        },
        {
          action: 'crash',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 130, endFrequency: 32, duration: 0.3, volume: 0.28 },
            ],
            noise: {
              duration: 0.3,
              volume: 0.26,
              filterFrequency: 900,
              endFilterFrequency: 140,
            },
          },
        },
        {
          action: 'boost',
          throttleMs: 280,
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 180, endFrequency: 360, duration: 0.14, volume: 0.1 },
            ],
          },
        },
        {
          action: 'stageClear',
          synth: {
            tones: [523, 659, 784, 1047].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.1,
              volume: 0.22,
              delay: idx * 0.08,
            })),
          },
        },
        {
          action: 'victory',
          synth: {
            tones: [523, 659, 784, 988, 1047].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: idx === 4 ? 0.36 : 0.11,
              volume: 0.24,
              delay: idx * 0.09,
            })),
          },
        },
        {
          action: 'gameOver',
          synth: {
            tones: [330, 277, 220, 165].map((frequency, idx) => ({
              type: 'sawtooth',
              frequency,
              duration: 0.15,
              volume: 0.2,
              delay: idx * 0.11,
            })),
          },
        },
        {
          action: 'lowTime',
          throttleMs: 950,
          synth: {
            tones: [{ type: 'square', frequency: 660, duration: 0.07, volume: 0.1 }],
          },
        },
      ],
    };
  }
}
