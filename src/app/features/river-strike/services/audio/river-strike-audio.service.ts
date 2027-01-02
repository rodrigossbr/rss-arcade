import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type RiverStrikeSoundAction =
  'shoot' | 'hit' | 'explode' | 'refuel' | 'lowFuel' | 'crash' | 'stageClear' | 'victory';

const LOW_FUEL_BEEP_INTERVAL_MS = 900;

@Injectable({
  providedIn: 'root',
})
export class RiverStrikeAudioService extends AudioService<RiverStrikeSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<RiverStrikeSoundAction> {
    return {
      actions: [
        {
          action: 'shoot',
          synth: {
            tones: [
              { type: 'square', frequency: 880, endFrequency: 220, duration: 0.09, volume: 0.14 },
            ],
          },
        },
        {
          action: 'hit',
          synth: {
            tones: [
              { type: 'square', frequency: 320, endFrequency: 140, duration: 0.06, volume: 0.18 },
              { type: 'triangle', frequency: 190, endFrequency: 95, duration: 0.07, volume: 0.16 },
            ],
          },
        },
        {
          action: 'explode',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 170, endFrequency: 32, duration: 0.22, volume: 0.22 },
            ],
            noise: {
              duration: 0.22,
              volume: 0.22,
              filterFrequency: 1100,
              endFilterFrequency: 160,
            },
          },
        },
        {
          action: 'refuel',
          synth: {
            tones: [440, 660, 880].map((frequency, index) => ({
              type: 'triangle',
              frequency,
              duration: 0.055,
              volume: 0.18,
              delay: index * 0.055,
            })),
          },
        },
        {
          action: 'lowFuel',
          throttleMs: LOW_FUEL_BEEP_INTERVAL_MS,
          synth: {
            tones: [{ type: 'square', frequency: 520, duration: 0.075, volume: 0.1 }],
          },
        },
        {
          action: 'crash',
          synth: {
            tones: [
              { type: 'sawtooth', frequency: 170, endFrequency: 32, duration: 0.48, volume: 0.32 },
            ],
            noise: {
              duration: 0.48,
              volume: 0.32,
              filterFrequency: 1100,
              endFilterFrequency: 160,
            },
          },
        },
        {
          action: 'stageClear',
          synth: {
            tones: [523, 659, 784, 1047].map((frequency, index) => ({
              type: 'triangle',
              frequency,
              duration: 0.11,
              volume: 0.22,
              delay: index * 0.085,
            })),
          },
        },
        {
          action: 'victory',
          synth: {
            tones: [523, 659, 784, 988, 1047].map((frequency, index) => ({
              type: 'triangle',
              frequency,
              duration: index === 4 ? 0.34 : 0.12,
              volume: 0.24,
              delay: index * 0.095,
            })),
          },
        },
      ],
    };
  }
}
