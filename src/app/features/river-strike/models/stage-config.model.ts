import { RiverStrikeStageKey } from './stage-key.model';

export interface RiverStrikeStageConfig {
  stageNumber: number;
  nameKey: RiverStrikeStageKey;
  targetDistance: number;
  scrollSpeed: number;
  minRiverWidth: number;
  maxRiverWidth: number;
  trendVolatility: number;
  spawnChance: number;
  fuelRatio: number;
  heliRatio: number;
  jetRatio: number;
  allowIslands: boolean;
  islandChance: number;
  fuelDrainPerFrame: number;
  bridgeHp: number;
  themeClass: string;
}
