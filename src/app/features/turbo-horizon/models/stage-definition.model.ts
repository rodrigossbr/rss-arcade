import { TurboHorizonStageKey } from './stage-key.model';
import { TurboWeather } from './weather.model';

export interface TurboStageDefinition {
  stageNumber: number;
  nameKey: TurboHorizonStageKey;
  targetOvertakes: number;
  timeLimit: number;
  maxCurve: number;
  trafficDensity: number;
  baseRivalSpeed: number;
  weatherSequence: readonly TurboWeather[];
}
