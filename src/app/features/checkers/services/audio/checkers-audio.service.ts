import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type CheckersSoundAction = 'select' | 'move' | 'capture' | 'king' | 'win' | 'lose' | 'draw';

@Injectable({
  providedIn: 'root',
})
export class CheckersAudioService extends AudioService<CheckersSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<CheckersSoundAction> {
    return {
      actions: [
        {
          action: 'select',
          synth: {
            tones: [
              { type: 'sine', frequency: 520, endFrequency: 660, duration: 0.05, volume: 0.1 },
            ],
          },
        },
        {
          action: 'move',
          synth: {
            tones: [
              { type: 'triangle', frequency: 280, endFrequency: 190, duration: 0.07, volume: 0.14 },
            ],
          },
        },
        {
          action: 'capture',
          synth: {
            tones: [
              { type: 'square', frequency: 440, endFrequency: 220, duration: 0.09, volume: 0.14 },
              {
                type: 'triangle',
                frequency: 660,
                endFrequency: 330,
                duration: 0.09,
                volume: 0.12,
                delay: 0.06,
              },
            ],
          },
        },
        {
          action: 'king',
          synth: {
            tones: [523.25, 659.25, 783.99, 1046.5].map((frequency, index) => ({
              type: 'triangle',
              frequency,
              duration: 0.08,
              volume: 0.16,
              delay: index * 0.065,
            })),
          },
        },
        {
          action: 'win',
          synth: {
            tones: [523.25, 659.25, 783.99, 1046.5].map((frequency, index) => ({
              type: 'square',
              frequency,
              duration: 0.11,
              volume: 0.14,
              delay: index * 0.09,
            })),
          },
        },
        {
          action: 'lose',
          synth: {
            tones: [392, 349.23, 311.13, 261.63].map((frequency, index) => ({
              type: 'sawtooth',
              frequency,
              duration: 0.13,
              volume: 0.12,
              delay: index * 0.11,
            })),
          },
        },
        {
          action: 'draw',
          synth: {
            tones: [440, 440].map((frequency, index) => ({
              type: 'triangle',
              frequency,
              duration: 0.1,
              volume: 0.12,
              delay: index * 0.14,
            })),
          },
        },
      ],
    };
  }
}
