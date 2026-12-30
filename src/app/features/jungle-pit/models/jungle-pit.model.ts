export type JunglePitStatus =
  'idle' | 'playing' | 'paused' | 'stage-clear' | 'game-over' | 'victory';

export type JunglePitBiome = 'day' | 'swamp' | 'cavern' | 'dusk' | 'night' | 'volcano' | 'temple';

export type JunglePitLayer = 'surface' | 'underground';

export type JunglePitRelicKind = 'gold' | 'ring' | 'chalice' | 'crown';

export type JunglePitInputKey = 'left' | 'right' | 'up' | 'down' | 'jump';

export class JunglePitConstants {
  public static readonly WIDTH = 800;
  public static readonly HEIGHT = 440;
  public static readonly SURFACE_Y = 290;
  public static readonly UNDERGROUND_TOP = 314;
  public static readonly UNDERGROUND_Y = 412;
  public static readonly PLAYER_W = 24;
  public static readonly PLAYER_H = 42;
  public static readonly RUN_SPEED = 225;
  public static readonly CLIMB_SPEED = 148;
  public static readonly GRAVITY = 1450;
  public static readonly JUMP_VELOCITY = -545;
  public static readonly VINE_RELEASE_VY = -445;
  public static readonly COYOTE_TIME = 0.11;
  public static readonly JUMP_BUFFER = 0.11;
  public static readonly INVULN_DURATION = 1.45;
  public static readonly STARTING_LIVES = 3;
  public static readonly TOTAL_STAGES = 10;
}

export interface PitHazard {
  readonly x: number;
  readonly width: number;
  readonly kind: 'tar' | 'water' | 'quicksand' | 'shaft';
  readonly pulsing?: boolean;
  readonly pulseSpeed?: number;
  readonly pulsePhase?: number;
}

export interface VineConfig {
  readonly anchorX: number;
  readonly length: number;
  readonly maxAngle: number;
  readonly speed: number;
  readonly phase: number;
}

export interface CrocodileConfig {
  readonly x: number;
  readonly width: number;
  readonly cycleSpeed: number;
  readonly phase: number;
}

export interface RollingLogConfig {
  readonly id: string;
  readonly speed: number;
  readonly startX: number;
  readonly radius: number;
}

export interface StaticHazardConfig {
  readonly x: number;
  readonly kind: 'fire' | 'snake';
  readonly width: number;
  readonly height: number;
}

export interface UndergroundEnemyConfig {
  readonly id: string;
  readonly kind: 'scorpion' | 'bat';
  readonly minX: number;
  readonly maxX: number;
  readonly speed: number;
  readonly startX: number;
  readonly yOffset?: number;
}

export interface LadderConfig {
  readonly x: number;
  readonly width: number;
}

export interface WallConfig {
  readonly x: number;
  readonly width: number;
  readonly layer: JunglePitLayer;
}

export interface RelicConfig {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly layer: JunglePitLayer;
  readonly kind: JunglePitRelicKind;
  readonly points: number;
}

export interface JunglePitScreenDef {
  readonly pits: readonly PitHazard[];
  readonly vines: readonly VineConfig[];
  readonly crocs: readonly CrocodileConfig[];
  readonly logs: readonly RollingLogConfig[];
  readonly hazards: readonly StaticHazardConfig[];
  readonly enemies: readonly UndergroundEnemyConfig[];
  readonly ladders: readonly LadderConfig[];
  readonly walls: readonly WallConfig[];
  readonly relics: readonly RelicConfig[];
  readonly hasGoal?: boolean;
  readonly goalX?: number;
}

export interface JunglePitStageDef {
  readonly stageNumber: number;
  readonly biome: JunglePitBiome;
  readonly timeLimit: number;
  readonly screens: readonly JunglePitScreenDef[];
}

export interface ActiveLogState {
  readonly id: string;
  x: number;
  readonly speed: number;
  readonly radius: number;
  rotation: number;
  scored: boolean;
}

export interface ActiveEnemyState {
  readonly id: string;
  readonly kind: 'scorpion' | 'bat';
  x: number;
  y: number;
  dir: 1 | -1;
  readonly minX: number;
  readonly maxX: number;
  readonly speed: number;
  readonly baseY: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  layer: JunglePitLayer;
  grounded: boolean;
  climbing: boolean;
  onVineIndex: number | null;
  vineCooldown: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  invulnTimer: number;
  runCycle: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface JunglePitRenderSnapshot {
  readonly status: JunglePitStatus;
  readonly stageNumber: number;
  readonly screenIndex: number;
  readonly biome: JunglePitBiome;
  readonly elapsedTime: number;
  readonly screen: JunglePitScreenDef;
  readonly player: PlayerState;
  readonly logs: readonly ActiveLogState[];
  readonly enemies: readonly ActiveEnemyState[];
  readonly collectedRelics: ReadonlySet<string>;
  readonly popups: readonly FloatingPopup[];
  readonly screenFlash: number;
}
