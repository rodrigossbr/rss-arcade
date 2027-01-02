export interface CavePlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  thrusting: boolean;
  onGround: boolean;
  invulnerableTimer: number;
  rotorAngle: number;
}
