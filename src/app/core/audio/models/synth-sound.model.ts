export interface SynthTone {
  type: OscillatorType;
  frequency: number;
  endFrequency?: number;
  duration: number;
  volume: number;
  delay?: number;
}

export interface SynthNoise {
  duration: number;
  volume: number;
  filterFrequency: number;
  endFilterFrequency?: number;
}

export interface SynthSound {
  tones?: SynthTone[];
  noise?: SynthNoise;
}
