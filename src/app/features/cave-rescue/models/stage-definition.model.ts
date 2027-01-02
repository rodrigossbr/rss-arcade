import { CaveBiomePalette } from './biome-palette.model';
import { CaveRoomDefinition } from './room-definition.model';
import { CaveRescueStageKey } from './stage-key.model';

export interface CaveStageDefinition {
  stageNumber: number;
  nameKey: CaveRescueStageKey;
  palette: CaveBiomePalette;
  startRoomCol: number;
  startRoomRow: number;
  rooms: readonly CaveRoomDefinition[];
}
