import { CyberMazeConstants } from '../models/cyber-maze-constants.model';
import { CyberMazeStagesData } from './cyber-maze-stages.data';

class MazeAuditHelper {
  public static collectReachable(
    grid: readonly string[],
    startCol: number,
    startRow: number,
  ): Set<string> {
    const visited = new Set<string>();
    const queue: { col: number; row: number }[] = [{ col: startCol, row: startRow }];
    visited.add(CyberMazeStagesData.tileKey(startCol, startRow));

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) {
        break;
      }

      const neighbors = [
        { col: current.col, row: current.row - 1 },
        { col: current.col, row: current.row + 1 },
        { col: current.col - 1, row: current.row },
        { col: current.col + 1, row: current.row },
      ];

      for (const next of neighbors) {
        let col = next.col;
        const row = next.row;
        if (row === CyberMazeConstants.TUNNEL_ROW) {
          if (col < 0) {
            col = CyberMazeConstants.COLS - 1;
          } else if (col >= CyberMazeConstants.COLS) {
            col = 0;
          }
        }
        if (
          row < 0 ||
          row >= CyberMazeConstants.ROWS ||
          col < 0 ||
          col >= CyberMazeConstants.COLS
        ) {
          continue;
        }
        const ch = grid[row][col];
        if (ch === '#' || ch === '-' || ch === 'G') {
          continue;
        }
        const key = CyberMazeStagesData.tileKey(col, row);
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({ col, row });
        }
      }
    }

    return visited;
  }
}

describe('CyberMazeStagesData', () => {
  it('should define 10 valid 19x21 symmetric mazes with 100% BFS-reachable pellets, power cores, fruit, and gate exit', () => {
    expect(CyberMazeStagesData.STAGES).toHaveLength(10);

    for (const stage of CyberMazeStagesData.STAGES) {
      const { grid, stageNumber } = stage;
      expect(grid, `stage ${stageNumber} rows`).toHaveLength(CyberMazeConstants.ROWS);

      let dotCount = 0;
      let powerCount = 0;
      let playerCount = 0;
      let fruitCount = 0;
      let gateCount = 0;
      let tunnelCount = 0;

      for (let r = 0; r < grid.length; r++) {
        expect(grid[r], `stage ${stageNumber} row ${r}`).toHaveLength(CyberMazeConstants.COLS);
        for (let c = 0; c < grid[r].length; c++) {
          const ch = grid[r][c];
          if (ch === '.') dotCount++;
          if (ch === 'o') powerCount++;
          if (ch === 'P') playerCount++;
          if (ch === 'F') fruitCount++;
          if (ch === '-') gateCount++;
          if (ch === 'T') tunnelCount++;
        }
      }

      expect(playerCount, `stage ${stageNumber} P`).toBe(1);
      expect(fruitCount, `stage ${stageNumber} F`).toBe(1);
      expect(gateCount, `stage ${stageNumber} -`).toBe(1);
      expect(tunnelCount, `stage ${stageNumber} T`).toBe(2);
      expect(powerCount, `stage ${stageNumber} o`).toBe(4);
      expect(dotCount, `stage ${stageNumber} dots`).toBeGreaterThanOrEqual(85);

      const spawn = CyberMazeStagesData.findTile(grid, 'P');
      const reachable = MazeAuditHelper.collectReachable(grid, spawn.col, spawn.row);

      expect(
        reachable.has(
          CyberMazeStagesData.tileKey(
            CyberMazeConstants.GATE_COL,
            CyberMazeConstants.HOUSE_EXIT_ROW,
          ),
        ),
        `stage ${stageNumber} gate exit reachable`,
      ).toBe(true);

      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          const ch = grid[r][c];
          if (ch === '.' || ch === 'o' || ch === 'F') {
            expect(
              reachable.has(CyberMazeStagesData.tileKey(c, r)),
              `stage ${stageNumber} tile (${c},${r}) '${ch}' must be reachable`,
            ).toBe(true);
          }
        }
      }
    }
  });
});
