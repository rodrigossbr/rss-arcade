import { Injectable } from '@angular/core';
import { CyberMazeStagesData } from '../../data/cyber-maze-stages.data';
import { CyberMazeConstants } from '../../models/cyber-maze-constants.model';
import { CyberMazeDirection } from '../../models/direction.model';
import { CyberMazeGhost } from '../../models/ghost-entity.model';
import { CyberMazeRenderSnapshot } from '../../models/render-snapshot.model';

@Injectable({
  providedIn: 'root',
})
export class CyberMazeRendererService {
  public render(ctx: CanvasRenderingContext2D, snapshot: CyberMazeRenderSnapshot): void {
    const t = CyberMazeConstants.TILE;
    const { stage } = snapshot;
    const { theme, grid } = stage;

    ctx.fillStyle = theme.floorBg;
    ctx.fillRect(0, 0, CyberMazeConstants.WIDTH, CyberMazeConstants.HEIGHT);

    this.drawFloorGrid(ctx, t);
    this.drawMazeWalls(ctx, grid, t, theme.wallFill, theme.wallStroke, theme.wallGlow);
    this.drawPellets(ctx, snapshot, t);

    if (snapshot.fruit.active) {
      this.drawFruit(ctx, snapshot.fruit, t);
    }

    this.drawPlayer(ctx, snapshot.player, t);

    for (const ghost of snapshot.ghosts) {
      this.drawGhost(ctx, ghost, snapshot.frightenedRemaining, snapshot.elapsed, t);
    }

    this.drawPopups(ctx, snapshot, t);

    if (snapshot.status === 'playing' && snapshot.readyTimer > 0) {
      this.drawReadyBanner(ctx);
    }
  }

  private drawFloorGrid(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.lineWidth = 1;
    for (let c = 1; c < CyberMazeConstants.COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * t, 0);
      ctx.lineTo(c * t, CyberMazeConstants.HEIGHT);
      ctx.stroke();
    }
    for (let r = 1; r < CyberMazeConstants.ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * t);
      ctx.lineTo(CyberMazeConstants.WIDTH, r * t);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawMazeWalls(
    ctx: CanvasRenderingContext2D,
    grid: readonly string[],
    t: number,
    fill: string,
    stroke: string,
    glow: string,
  ): void {
    ctx.save();
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        const x = c * t;
        const y = r * t;
        if (ch === '#') {
          ctx.fillStyle = fill;
          ctx.fillRect(x + 2, y + 2, t - 4, t - 4);
        } else if (ch === '-') {
          ctx.fillStyle = '#f472b6';
          ctx.fillRect(x, y + t * 0.4, t, 5);
        } else if (ch === 'T') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
          ctx.fillRect(x, y + 3, t, t - 6);
          ctx.fillStyle = stroke;
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(c === 0 ? '◀' : '▶', x + t / 2, y + t / 2);
        }
      }
    }

    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.2;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 7;

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] !== '#') {
          continue;
        }
        const x = c * t;
        const y = r * t;
        if (r === 0 || grid[r - 1][c] !== '#') {
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 2);
          ctx.lineTo(x + t - 2, y + 2);
          ctx.stroke();
        }
        if (r === grid.length - 1 || grid[r + 1][c] !== '#') {
          ctx.beginPath();
          ctx.moveTo(x + 2, y + t - 2);
          ctx.lineTo(x + t - 2, y + t - 2);
          ctx.stroke();
        }
        if (c === 0 || grid[r][c - 1] !== '#') {
          ctx.beginPath();
          ctx.moveTo(x + 2, y + 2);
          ctx.lineTo(x + 2, y + t - 2);
          ctx.stroke();
        }
        if (c === grid[r].length - 1 || grid[r][c + 1] !== '#') {
          ctx.beginPath();
          ctx.moveTo(x + t - 2, y + 2);
          ctx.lineTo(x + t - 2, y + t - 2);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  private drawPellets(
    ctx: CanvasRenderingContext2D,
    snapshot: CyberMazeRenderSnapshot,
    t: number,
  ): void {
    const { grid, theme } = snapshot.stage;
    const pulse = 0.8 + 0.25 * Math.sin(snapshot.elapsed * 7);

    ctx.save();
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        if (ch !== '.' && ch !== 'o') {
          continue;
        }
        if (snapshot.eatenTiles.has(CyberMazeStagesData.tileKey(c, r))) {
          continue;
        }

        const cx = (c + 0.5) * t;
        const cy = (r + 0.5) * t;
        if (ch === '.') {
          ctx.fillStyle = theme.dotColor;
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(cx, cy, 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = theme.powerColor;
          ctx.shadowColor = theme.powerColor;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(cx, cy, 7.2 * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  private drawFruit(
    ctx: CanvasRenderingContext2D,
    fruit: CyberMazeRenderSnapshot['fruit'],
    t: number,
  ): void {
    const cx = (fruit.col + 0.5) * t;
    const cy = (fruit.row + 0.5) * t + fruit.pulse * 2;

    ctx.save();
    ctx.shadowColor = fruit.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = fruit.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 8, cy);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 8, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    player: CyberMazeRenderSnapshot['player'],
    t: number,
  ): void {
    const cx = (player.x + 0.5) * t;
    const cy = (player.y + 0.5) * t;
    const radius = t * 0.42;

    ctx.save();
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#facc15';

    if (player.dyingProgress > 0) {
      const gap = Math.min(Math.PI, player.dyingProgress * Math.PI);
      if (gap < Math.PI - 0.05) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(
          cx,
          cy,
          radius * (1 - player.dyingProgress * 0.35),
          -Math.PI / 2 + gap,
          Math.PI * 1.5 - gap,
        );
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const baseAngle = CyberMazeRendererService.dirAngle(player.dir);
    const mouth = 0.08 + Math.abs(Math.sin(player.mouthPhase)) * 0.62;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, baseAngle + mouth, baseAngle + Math.PI * 2 - mouth);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawGhost(
    ctx: CanvasRenderingContext2D,
    ghost: CyberMazeGhost,
    frightenedRemaining: number,
    elapsed: number,
    t: number,
  ): void {
    const cx = (ghost.x + 0.5) * t;
    const cy = (ghost.y + 0.5) * t;
    const r = t * 0.41;

    ctx.save();
    if (ghost.mode !== 'eaten') {
      const flashing =
        ghost.mode === 'frightened' &&
        frightenedRemaining < 2.2 &&
        Math.floor(elapsed * 8) % 2 === 0;
      const bodyColor =
        ghost.mode === 'frightened' ? (flashing ? '#f8fafc' : '#2563eb') : ghost.color;

      ctx.fillStyle = bodyColor;
      ctx.shadowColor = bodyColor;
      ctx.shadowBlur = 9;

      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.15, r, Math.PI, 0, false);
      ctx.lineTo(cx + r, cy + r * 0.9);
      const wave = Math.sin(elapsed * 12) * 2;
      ctx.lineTo(cx + r * 0.55, cy + r * 0.6 + wave);
      ctx.lineTo(cx + r * 0.18, cy + r * 0.92);
      ctx.lineTo(cx - r * 0.18, cy + r * 0.6 - wave);
      ctx.lineTo(cx - r * 0.55, cy + r * 0.92);
      ctx.lineTo(cx - r, cy + r * 0.6 + wave);
      ctx.closePath();
      ctx.fill();
    }

    const eyeOffsetX = r * 0.34;
    const eyeY = cy - r * 0.12;
    const pupilShift = CyberMazeRendererService.pupilOffset(ghost.dir);
    ctx.shadowBlur = 0;

    if (ghost.mode === 'frightened') {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx - eyeOffsetX, eyeY, 2.3, 0, Math.PI * 2);
      ctx.arc(cx + eyeOffsetX, eyeY, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    for (const side of [-1, 1]) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(cx + side * eyeOffsetX, eyeY, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ghost.mode === 'eaten' ? '#22d3ee' : '#0f172a';
      ctx.beginPath();
      ctx.arc(cx + side * eyeOffsetX + pupilShift.dx, eyeY + pupilShift.dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawPopups(
    ctx: CanvasRenderingContext2D,
    snapshot: CyberMazeRenderSnapshot,
    t: number,
  ): void {
    ctx.save();
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const popup of snapshot.popups) {
      ctx.globalAlpha = Math.max(0, popup.life / popup.maxLife);
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, (popup.x + 0.5) * t, (popup.y + 0.5) * t);
    }
    ctx.restore();
  }

  private drawReadyBanner(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.font = '900 18px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#facc15';
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 10;
    ctx.fillText(
      'READY!',
      (CyberMazeConstants.FRUIT_COL + 0.5) * CyberMazeConstants.TILE,
      (CyberMazeConstants.FRUIT_ROW + 0.5) * CyberMazeConstants.TILE,
    );
    ctx.restore();
  }

  private static dirAngle(dir: CyberMazeDirection): number {
    switch (dir) {
      case 'right':
        return 0;
      case 'down':
        return Math.PI / 2;
      case 'left':
        return Math.PI;
      case 'up':
        return -Math.PI / 2;
    }
  }

  private static pupilOffset(dir: CyberMazeDirection): { dx: number; dy: number } {
    switch (dir) {
      case 'up':
        return { dx: 0, dy: -1.3 };
      case 'down':
        return { dx: 0, dy: 1.3 };
      case 'left':
        return { dx: -1.3, dy: 0 };
      case 'right':
        return { dx: 1.3, dy: 0 };
    }
  }
}
