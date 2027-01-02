export interface ArcadeMusicTrack {
  tempoBpm: number;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  leadNotes: readonly number[];
  bassNotes: readonly number[];
  volume: number;
}
