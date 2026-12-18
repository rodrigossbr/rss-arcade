import { SynthSound } from './synth-sound.model';

export interface FileAudioAction<T extends string> {
  action: T;
  path: string;
  volume: number;
}

export interface SynthAudioAction<T extends string> {
  action: T;
  synth: SynthSound;
}

export type AudioAction<T extends string> = FileAudioAction<T> | SynthAudioAction<T>;
