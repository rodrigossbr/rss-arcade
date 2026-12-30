import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type RiverRaidSoundAction = 'shoot' | 'explode' | 'refuel' | 'lowFuel' | 'crash';

const LOW_FUEL_BEEP_INTERVAL_MS = 900;

@Injectable({
  providedIn: 'root',
})
export class RiverRaidAudioService extends AudioService<RiverRaidSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<RiverRaidSoundAction> {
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
      ],
    };
  }
}
