import { CaveEnemyType } from './enemy-type.model';

export interface CaveEnemyEntity {
  id: number;
  type: CaveEnemyType;
  roomKey: string;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  phase: number;
  alive: boolean;
}
