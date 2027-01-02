import { TurboRivalCar } from './rival-car.model';
import { TurboStageDefinition } from './stage-definition.model';
import { TurboWeather } from './weather.model';

export interface TurboRenderSnapshot {
  stage: TurboStageDefinition;
  weather: TurboWeather;
  roadDistance: number;
  curve: number;
  playerX: number;
  steerAngle: number;
  speedKmh: number;
  maxSpeedKmh: number;
  boosting: boolean;
  braking: boolean;
  offRoad: boolean;
  invulnTimer: number;
  shakeTimer: number;
  rivals: readonly TurboRivalCar[];
  elapsed: number;
}
