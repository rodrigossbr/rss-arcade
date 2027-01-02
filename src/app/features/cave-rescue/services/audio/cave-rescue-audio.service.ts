import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type CaveRescueSoundAction =
  | 'laser'
  | 'plantTnt'
  | 'explode'
  | 'enemyHit'
  | 'hurt'
  | 'rescue'
  | 'stageClear'
  | 'victory'
  | 'gameOver'
  | 'lightOut';

@Injectable({
  providedIn: 'root',
})
export class CaveRescueAudioService extends AudioService<CaveRescueSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<CaveRescueSoundAction> {
    return {
      actions: [
        {
          action: 'laser',
          synth: {
            tones: [
              { type: 'square', frequency: 1120, endFrequency: 280, duration: 0.08, volume: 0.14 },
            ],
          },
        },
        {
          action: 'plantTnt',
          synth: {
            tones: [
              { type: 'triangle', frequency: 240, endFrequency: 180, duration: 0.08, volume: 0.2 },
            ],
          },
        },
        {
          action: 'explode',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 140, endFrequency: 28, duration: 0.36, volume: 0.28 },
            ],
            noise: {
              duration: 0.36,
              volume: 0.28,
              filterFrequency: 980,
              endFilterFrequency: 120,
            },
          },
        },
        {
          action: 'enemyHit',
          synth: {
            tones: [
              { type: 'square', frequency: 520, endFrequency: 180, duration: 0.11, volume: 0.18 },
            ],
          },
        },
        {
          action: 'hurt',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 220, endFrequency: 65, duration: 0.26, volume: 0.24 },
            ],
          },
        },
        {
          action: 'rescue',
          synth: {
            tones: [440, 554, 659].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.08,
              volume: 0.2,
              delay: idx * 0.06,
            })),
          },
        },
        {
          action: 'stageClear',
          synth: {
            tones: [523, 659, 784, 1047].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.11,
              volume: 0.22,
              delay: idx * 0.085,
            })),
          },
        },
        {
          action: 'victory',
          synth: {
            tones: [523, 659, 784, 988, 1047].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: idx === 4 ? 0.35 : 0.12,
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
              duration: 0.16,
              volume: 0.2,
              delay: idx * 0.12,
            })),
          },
        },
        {
          action: 'lightOut',
          synth: {
            tones: [
              { type: 'triangle', frequency: 480, endFrequency: 90, duration: 0.18, volume: 0.18 },
            ],
          },
        },
      ],
    };
  }
}
