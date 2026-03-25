export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type EntityType = 'PLAYER' | 'BULLET' | 'ENEMY_HELI' | 'ENEMY_SHIP' | 'FUEL';

export interface GameEntity extends BoundingBox {
  id: number;
  type: EntityType;
  speedX: number;
  active: boolean;
}

export interface RiverSlice {
  id: number;
  y: number;
  height: number;
  leftBank: number;
  rightBank: number;
}

export interface Player extends BoundingBox {
  speedX: number;
  maxSpeed: number;
}
