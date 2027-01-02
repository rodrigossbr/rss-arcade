import { CyberMazeStageTheme } from './stage-theme.model';

export interface CyberMazeStageDefinition {
  readonly stageNumber: number;
  readonly nameKey: 's1' | 's2' | 's3' | 's4' | 's5' | 's6' | 's7' | 's8' | 's9' | 's10';
  readonly grid: readonly string[];
  readonly theme: CyberMazeStageTheme;
  readonly playerSpeed: number;
  readonly ghostSpeed: number;
  readonly frightenedDuration: number;
  readonly fruitPoints: number;
  readonly releaseDelays: readonly [number, number, number, number];
}
