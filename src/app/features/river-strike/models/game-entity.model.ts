import { BoundingBox } from './bounding-box.model';
import { EntityType } from './entity-type.model';

export interface GameEntity extends BoundingBox {
  id: number;
  type: EntityType;
  speedX: number;
  active: boolean;
  hp: number;
  maxHp: number;
}
