import { CyberMazeDirection } from './direction.model';
import { CyberMazePopup } from './floating-popup.model';
import { CyberMazeStatus } from './game-status.model';
import { CyberMazeGhost } from './ghost-entity.model';
import { CyberMazeStageDefinition } from './stage-definition.model';

export interface CyberMazeRenderSnapshot {
  readonly stage: CyberMazeStageDefinition;
  readonly status: CyberMazeStatus;
  readonly eatenTiles: ReadonlySet<string>;
  readonly player: {
    readonly x: number;
    readonly y: number;
    readonly dir: CyberMazeDirection;
    readonly mouthPhase: number;
    readonly dyingProgress: number;
  };
  readonly ghosts: readonly CyberMazeGhost[];
  readonly fruit: {
    readonly active: boolean;
    readonly col: number;
    readonly row: number;
    readonly points: number;
    readonly color: string;
    readonly pulse: number;
  };
  readonly frightenedRemaining: number;
  readonly readyTimer: number;
  readonly popups: readonly CyberMazePopup[];
  readonly elapsed: number;
}
