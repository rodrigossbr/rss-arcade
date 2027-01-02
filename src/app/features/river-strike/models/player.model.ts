import { BoundingBox } from './bounding-box.model';

export interface Player extends BoundingBox {
  speedX: number;
  maxSpeed: number;
}
