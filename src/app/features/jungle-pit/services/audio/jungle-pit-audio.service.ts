import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type JunglePitSoundAction =
  'jump' | 'vine' | 'relic' | 'logBonus' | 'hit' | 'stageClear' | 'gameOver' | 'victory';

@Injectable({
  providedIn: 'root',
})
export class JunglePitAudioService extends AudioService<JunglePitSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<JunglePitSoundAction> {
    return {
      actions: [
        {
          action: 'jump',
          synth: {
            tones: [
              { type: 'square', frequency: 240, endFrequency: 620, duration: 0.11, volume: 0.14 },
            ],
          },
        },
        {
          // Classic Atari Pitfall-inspired vine swing yell sweep
          action: 'vine',
          synth: {
            tones: [
              {
                type: 'triangle',
                frequency: 420,
                endFrequency: 780,
                duration: 0.12,
                volume: 0.18,
              },
              {
                type: 'triangle',
                frequency: 780,
                endFrequency: 520,
                delay: 0.12,
                duration: 0.12,
                volume: 0.16,
              },
              {
                type: 'triangle',
                frequency: 520,
                endFrequency: 860,
                delay: 0.24,
                duration: 0.14,
                volume: 0.16,
              },
            ],
          },
        },
        {
          action: 'relic',
          synth: {
            tones: [587.33, 880, 1174.66].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.075,
              volume: 0.2,
              delay: idx * 0.06,
            })),
          },
        },
        {
          action: 'logBonus',
          synth: {
            tones: [
              { type: 'sine', frequency: 520, endFrequency: 780, duration: 0.07, volume: 0.12 },
            ],
          },
        },
        {
          action: 'hit',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 210, endFrequency: 48, duration: 0.3, volume: 0.24 },
            ],
            noise: {
              duration: 0.22,
              volume: 0.18,
              filterFrequency: 900,
              endFilterFrequency: 160,
            },
          },
        },
        {
          action: 'stageClear',
          synth: {
            tones: [523.25, 659.25, 783.99, 1046.5].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.11,
              volume: 0.2,
              delay: idx * 0.09,
            })),
          },
        },
        {
          action: 'gameOver',
          synth: {
            tones: [392, 349.23, 311.13, 261.63].map((frequency, idx) => ({
              type: 'sawtooth',
              frequency,
              duration: 0.16,
              volume: 0.16,
              delay: idx * 0.15,
            })),
          },
        },
        {
          action: 'victory',
          synth: {
            tones: [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.13,
              volume: 0.22,
              delay: idx * 0.09,
            })),
          },
        },
      ],
    };
  }
}
