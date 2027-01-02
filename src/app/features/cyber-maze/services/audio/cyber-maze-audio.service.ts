import { Injectable } from '@angular/core';
import { AudioDefinitions, AudioService } from '@rssbr/audio';

export type CyberMazeSoundAction =
  | 'chompA'
  | 'chompB'
  | 'powerPellet'
  | 'eatGhost'
  | 'fruit'
  | 'loseLife'
  | 'stageClear'
  | 'victory'
  | 'gameOver';

@Injectable({
  providedIn: 'root',
})
export class CyberMazeAudioService extends AudioService<CyberMazeSoundAction> {
  public constructor() {
    super();
  }

  public override audioDefinitions(): AudioDefinitions<CyberMazeSoundAction> {
    return {
      actions: [
        {
          action: 'chompA',
          throttleMs: 90,
          synth: {
            tones: [
              {
                type: 'triangle',
                frequency: 280,
                endFrequency: 460,
                duration: 0.065,
                volume: 0.14,
              },
            ],
          },
        },
        {
          action: 'chompB',
          throttleMs: 90,
          synth: {
            tones: [
              {
                type: 'triangle',
                frequency: 440,
                endFrequency: 260,
                duration: 0.065,
                volume: 0.14,
              },
            ],
          },
        },
        {
          action: 'powerPellet',
          synth: {
            tones: [
              { type: 'square', frequency: 260, endFrequency: 780, duration: 0.18, volume: 0.18 },
              {
                type: 'triangle',
                frequency: 520,
                endFrequency: 1040,
                duration: 0.18,
                volume: 0.14,
                delay: 0.09,
              },
            ],
          },
        },
        {
          action: 'eatGhost',
          synth: {
            tones: [
              { type: 'square', frequency: 340, endFrequency: 960, duration: 0.16, volume: 0.2 },
              {
                type: 'triangle',
                frequency: 660,
                endFrequency: 1320,
                duration: 0.14,
                volume: 0.18,
                delay: 0.1,
              },
            ],
          },
        },
        {
          action: 'fruit',
          synth: {
            tones: [523, 659, 880, 1047].map((frequency, idx) => ({
              type: 'triangle',
              frequency,
              duration: 0.07,
              volume: 0.18,
              delay: idx * 0.05,
            })),
          },
        },
        {
          action: 'loseLife',
          synth: {
            tones: [520, 440, 350, 270, 190].map((frequency, idx) => ({
              type: 'sawtooth',
              frequency,
              duration: 0.12,
              volume: 0.2,
              delay: idx * 0.1,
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
              duration: idx === 4 ? 0.34 : 0.11,
              volume: 0.24,
              delay: idx * 0.09,
            })),
          },
        },
        {
          action: 'gameOver',
          synth: {
            tones: [330, 294, 247, 196].map((frequency, idx) => ({
              type: 'sawtooth',
              frequency,
              duration: 0.16,
              volume: 0.2,
              delay: idx * 0.12,
            })),
          },
        },
      ],
    };
  }
}
