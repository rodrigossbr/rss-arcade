import { Injectable } from '@angular/core';
import { CaveRescueConstants } from '../../models/cave-constants.model';
import { CaveEnemyEntity } from '../../models/enemy-entity.model';
import { CaveRenderSnapshot } from '../../models/render-snapshot.model';

@Injectable({
  providedIn: 'root',
})
export class CaveRescueRendererService {
  public render(ctx: CanvasRenderingContext2D, snapshot: CaveRenderSnapshot): void {
    const { width, height } = ctx.canvas;
    const { stage, grid, elapsed, shakeTimer } = snapshot;

    ctx.save();
    if (shakeTimer > 0) {
      const mag = Math.min(7, shakeTimer * 18);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, stage.palette.bgTop);
    bg.addColorStop(1, stage.palette.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    this.drawTiles(ctx, grid, snapshot);

    if (snapshot.lanternPos && snapshot.lanternPos.intact) {
      this.drawLantern(ctx, snapshot.lanternPos.x, snapshot.lanternPos.y, elapsed);
    }

    if (snapshot.minerPos) {
      this.drawMiner(ctx, snapshot.minerPos.x, snapshot.minerPos.y, elapsed);
    }

    for (const enemy of snapshot.enemies) {
      this.drawEnemy(ctx, enemy, elapsed);
    }

    for (const tnt of snapshot.dynamites) {
      this.drawDynamite(ctx, tnt.x, tnt.y, tnt.fuseRemaining, elapsed);
    }

    if (snapshot.laser) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(snapshot.laser.x1, snapshot.laser.y1);
      ctx.lineTo(snapshot.laser.x2, snapshot.laser.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    this.drawPlayer(ctx, snapshot);

    for (const blast of snapshot.explosions) {
      const progress = 1 - blast.timer / blast.maxTimer;
      const r = blast.radius * (0.35 + progress * 0.65);
      const grad = ctx.createRadialGradient(blast.x, blast.y, r * 0.1, blast.x, blast.y, r);
      grad.addColorStop(0, `rgba(255, 251, 235, ${1 - progress})`);
      grad.addColorStop(0.5, `rgba(249, 115, 22, ${(1 - progress) * 0.85})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(blast.x, blast.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (snapshot.isDark) {
      this.drawDarkMask(ctx, width, height, snapshot);
    }

    ctx.restore();
  }

  private drawTiles(
    ctx: CanvasRenderingContext2D,
    grid: string[][],
    snapshot: CaveRenderSnapshot,
  ): void {
    const ts = CaveRescueConstants.TILE_SIZE;
    const { palette } = snapshot.stage;

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        const x = c * ts;
        const y = r * ts;

        if (ch === '#') {
          ctx.fillStyle = palette.wallMain;
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = palette.wallHighlight;
          ctx.fillRect(x, y, ts, 4);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
          ctx.fillRect(x, y + ts - 4, ts, 4);
        } else if (ch === 'B') {
          ctx.fillStyle = palette.barrier;
          ctx.fillRect(x + 1, y + 1, ts - 2, ts - 2);
          ctx.strokeStyle = palette.barrierCrack;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 8);
          ctx.lineTo(x + 20, y + 20);
          ctx.lineTo(x + 34, y + 10);
          ctx.moveTo(x + 20, y + 20);
          ctx.lineTo(x + 12, y + 34);
          ctx.stroke();
        } else if (ch === 'L') {
          const pulse = 0.78 + Math.sin(snapshot.elapsed * 6 + c) * 0.22;
          ctx.fillStyle = palette.lava;
          ctx.globalAlpha = pulse;
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(x + 4, y + 4, ts - 8, 6);
          ctx.globalAlpha = 1;
        } else if (ch === 'W') {
          ctx.fillStyle = palette.water;
          ctx.fillRect(x, y + 6, ts, ts - 6);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
          const wave = Math.sin(snapshot.elapsed * 4 + c) * 3;
          ctx.fillRect(x, y + 6 + wave, ts, 4);
        }
      }
    }
  }

  private drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, elapsed: number): void {
    const glowR = 54 + Math.sin(elapsed * 5) * 6;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, glowR);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - 6, y - 8, 12, 16);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 6, y - 8, 12, 16);
  }

  private drawMiner(ctx: CanvasRenderingContext2D, x: number, y: number, elapsed: number): void {
    const wave = Math.sin(elapsed * 8) * 5;

    ctx.save();
    ctx.lineCap = 'round';

    // Legs & boots
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 6);
    ctx.lineTo(x - 4, y + 14);
    ctx.moveTo(x + 3, y + 6);
    ctx.lineTo(x + 4, y + 14);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 6, y + 13, 5, 3);
    ctx.fillRect(x + 1, y + 13, 5, 3);

    // Overalls torso & belt
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x - 5, y - 3, 10, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x - 5, y - 3, 10, 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 5, y + 4, 10, 2);

    // Waving arms & hands
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 1);
    ctx.lineTo(x - 13, y - 10 + wave);
    ctx.moveTo(x + 5, y - 1);
    ctx.lineTo(x + 13, y - 10 - wave);
    ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(x - 13, y - 10 + wave, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 13, y - 10 - wave, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Head, hard hat & headlamp
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(x, y - 7.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(x, y - 8.5, 5.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 7, y - 9, 14, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 2, y - 13, 4, 3);

    // Callout label
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HELP!', x, y - 22 + Math.sin(elapsed * 5) * 2);
    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, enemy: CaveEnemyEntity, elapsed: number): void {
    const cx = enemy.x + enemy.width / 2;
    const cy = enemy.y + enemy.height / 2;

    if (enemy.type === 'bat') {
      const flap = Math.sin(elapsed * 18 + enemy.phase) * 7;
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx - 16, cy - 4 + flap);
      ctx.lineTo(cx - 10, cy + 8);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 16, cy - 4 + flap);
      ctx.lineTo(cx + 10, cy + 8);
      ctx.fill();
      ctx.fillStyle = '#f87171';
      ctx.fillRect(cx - 3, cy - 2, 2, 2);
      ctx.fillRect(cx + 2, cy - 2, 2, 2);
    } else if (enemy.type === 'spider') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 6);
      ctx.lineTo(cx + 14, cy + 6);
      ctx.moveTo(cx - 14, cy + 6);
      ctx.lineTo(cx + 14, cy - 6);
      ctx.stroke();
    } else if (enemy.type === 'snake') {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.roundRect(enemy.x, enemy.y + 6, enemy.width, 12, 6);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      const eyeX = enemy.vx >= 0 ? enemy.x + enemy.width - 7 : enemy.x + 5;
      ctx.fillRect(eyeX, enemy.y + 9, 3, 3);
    } else {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(cx - 2, cy - 9, 4, 18);
    }
  }

  private drawDynamite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    fuse: number,
    elapsed: number,
  ): void {
    const blink = Math.sin(elapsed * 26) > 0;
    ctx.fillStyle = blink ? '#ef4444' : '#b91c1c';
    ctx.fillRect(x - 6, y - 14, 12, 16);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y - 18, blink ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 6, 16 + (1.3 - fuse) * 14, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, snapshot: CaveRenderSnapshot): void {
    const p = snapshot.player;
    if (p.invulnerableTimer > 0 && Math.floor(p.invulnerableTimer * 12) % 2 === 0) {
      return;
    }

    const cx = p.x + p.width / 2;
    const facing = p.facing;
    const rotorW = 14 + Math.abs(Math.sin(p.rotorAngle)) * 18;
    const legSwing = p.onGround
      ? Math.abs(p.vx) > 5
        ? Math.sin(snapshot.elapsed * 16) * 5
        : 0
      : -3 * facing;
    const armBob = p.onGround ? -legSwing * 0.45 : Math.sin(snapshot.elapsed * 12) * 1.5;

    ctx.save();
    ctx.lineCap = 'round';

    // Backpack & propeller mast
    const packX = facing === 1 ? cx - 9 : cx + 3;
    ctx.fillStyle = '#475569';
    ctx.fillRect(packX, p.y + 10, 6, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - 1.5, p.y - 5, 3, 7);

    // Thruster flame below backpack when flying
    if (p.thrusting) {
      const flameX = packX + 3;
      const flameLen = 10 + Math.random() * 6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(flameX - 4, p.y + 22);
      ctx.lineTo(flameX + 4, p.y + 22);
      ctx.lineTo(flameX, p.y + 22 + flameLen);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(flameX - 2, p.y + 22);
      ctx.lineTo(flameX + 2, p.y + 22);
      ctx.lineTo(flameX, p.y + 22 + flameLen * 0.6);
      ctx.fill();
    }

    // Animated legs & boots
    const footY = p.y + p.height - 2;
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 2.5, p.y + 20);
    ctx.lineTo(cx - 3 + legSwing, footY);
    ctx.moveTo(cx + 2.5, p.y + 20);
    ctx.lineTo(cx + 3 - legSwing, footY);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 4.5 + legSwing + facing, footY - 1, 5, 3.5);
    ctx.fillRect(cx + 0.5 - legSwing + facing, footY - 1, 5, 3.5);

    // Rescue jacket torso & belt
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cx - 5, p.y + 11, 10, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 5, p.y + 18, 10, 2.5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx + facing * 1 - 1.5, p.y + 18, 3, 2.5);

    // Front arm & hand
    const handX = cx + facing * 8;
    const handY = p.y + 15 + armBob;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + facing * 2, p.y + 13);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(handX, handY, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Head, face, helmet & laser visor
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, p.y + 6.5, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx, p.y + 5.5, 5.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx + (facing === 1 ? 0 : -8), p.y + 4.5, 8, 2);

    ctx.fillStyle = '#38bdf8';
    const visorX = facing === 1 ? cx + 0.5 : cx - 6;
    ctx.fillRect(visorX, p.y + 5, 5.5, 3);

    // Spinning top rotor blades & hub
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx - rotorW, p.y - 5);
    ctx.lineTo(cx + rotorW, p.y - 5);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx, p.y - 5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawDarkMask(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    snapshot: CaveRenderSnapshot,
  ): void {
    const px = snapshot.player.x + snapshot.player.width / 2;
    const py = snapshot.player.y + snapshot.player.height / 2;
    const mask = ctx.createRadialGradient(px, py, 36, px, py, 160);
    mask.addColorStop(0, 'rgba(0, 0, 0, 0.05)');
    mask.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
    mask.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, width, height);
  }
}
