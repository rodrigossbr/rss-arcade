import { CaveDynamiteEntity } from './dynamite-entity.model';
import { CaveEnemyEntity } from './enemy-entity.model';
import { CaveExplosionEffect } from './explosion-effect.model';
import { CaveLaserBeam } from './laser-beam.model';
import { CavePlayerState } from './player-state.model';
import { CaveStageDefinition } from './stage-definition.model';

export interface CaveRenderSnapshot {
  stage: CaveStageDefinition;
  roomKey: string;
  grid: string[][];
  isDark: boolean;
  player: CavePlayerState;
  enemies: readonly CaveEnemyEntity[];
  dynamites: readonly CaveDynamiteEntity[];
  explosions: readonly CaveExplosionEffect[];
  laser: CaveLaserBeam | null;
  minerPos: { x: number; y: number } | null;
  lanternPos: { x: number; y: number; intact: boolean } | null;
  elapsed: number;
  shakeTimer: number;
}
