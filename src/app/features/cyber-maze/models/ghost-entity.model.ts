import { CyberMazeDirection } from './direction.model';
import { CyberMazeGhostMode } from './ghost-mode.model';
import { CyberMazeGhostPersonality } from './ghost-personality.model';

export interface CyberMazeGhost {
  readonly id: string;
  readonly personality: CyberMazeGhostPersonality;
  readonly color: string;
  x: number;
  y: number;
  dir: CyberMazeDirection;
  mode: CyberMazeGhostMode;
  releaseTimer: number;
  readonly scatterTarget: { readonly col: number; readonly row: number };
  readonly homeTile: { readonly col: number; readonly row: number };
}
