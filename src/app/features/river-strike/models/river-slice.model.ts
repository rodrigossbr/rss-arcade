export interface RiverSlice {
  id: number;
  y: number;
  height: number;
  leftBank: number;
  rightBank: number;
  islandStart?: number;
  islandWidth?: number;
  isBridgeRow?: boolean;
}
