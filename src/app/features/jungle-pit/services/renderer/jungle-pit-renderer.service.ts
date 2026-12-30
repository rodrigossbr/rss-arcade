import { Injectable } from '@angular/core';
import {
  ActiveEnemyState,
  ActiveLogState,
  CrocodileConfig,
  JunglePitBiome,
  JunglePitConstants,
  JunglePitRenderSnapshot,
  PitHazard,
  PlayerState,
  RelicConfig,
  StaticHazardConfig,
  VineConfig,
} from '../../models/jungle-pit.model';
import { JunglePitEngineService } from '../engine/jungle-pit-engine.service';

interface BiomePalette {
  readonly skyTop: string;
  readonly skyBottom: string;
  readonly canopyDark: string;
  readonly canopyMid: string;
  readonly trunk: string;
  readonly grass: string;
  readonly soil: string;
  readonly tunnelBg: string;
  readonly tunnelBrick: string;
  readonly ambientAccent: string;
}

@Injectable({
  providedIn: 'root',
})
export class JunglePitRendererService {
  private static readonly BIOMES: Readonly<Record<JunglePitBiome, BiomePalette>> = {
    day: {
      skyTop: '#071c2c',
      skyBottom: '#0f3d3e',
      canopyDark: '#064e3b',
      canopyMid: '#059669',
      trunk: '#5c3a21',
      grass: '#22c55e',
      soil: '#7c4a21',
      tunnelBg: '#1c120c',
      tunnelBrick: '#452816',
      ambientAccent: '#fde047',
    },
    swamp: {
      skyTop: '#081b1f',
      skyBottom: '#134e4a',
      canopyDark: '#064e3b',
      canopyMid: '#0d9488',
      trunk: '#4b3621',
      grass: '#10b981',
      soil: '#5e3c1e',
      tunnelBg: '#141918',
      tunnelBrick: '#2f3d38',
      ambientAccent: '#34d399',
    },
    cavern: {
      skyTop: '#0b1024',
      skyBottom: '#1e293b',
      canopyDark: '#1e293b',
      canopyMid: '#334155',
      trunk: '#475569',
      grass: '#14b8a6',
      soil: '#4c3526',
      tunnelBg: '#0f0e17',
      tunnelBrick: '#3f2e24',
      ambientAccent: '#38bdf8',
    },
    dusk: {
      skyTop: '#2a0f2e',
      skyBottom: '#9a3412',
      canopyDark: '#14332a',
      canopyMid: '#15803d',
      trunk: '#4a2511',
      grass: '#4ade80',
      soil: '#78350f',
      tunnelBg: '#1a100c',
      tunnelBrick: '#4a2214',
      ambientAccent: '#fb923c',
    },
    night: {
      skyTop: '#030712',
      skyBottom: '#0f172a',
      canopyDark: '#052e16',
      canopyMid: '#065f46',
      trunk: '#292524',
      grass: '#10b981',
      soil: '#3b2516',
      tunnelBg: '#09090b',
      tunnelBrick: '#27272a',
      ambientAccent: '#7dd3fc',
    },
    volcano: {
      skyTop: '#1c0909',
      skyBottom: '#7f1d1d',
      canopyDark: '#291515',
      canopyMid: '#7c2d12',
      trunk: '#3f1d1d',
      grass: '#d97706',
      soil: '#572415',
      tunnelBg: '#170a0a',
      tunnelBrick: '#521b1b',
      ambientAccent: '#f97316',
    },
    temple: {
      skyTop: '#0c1028',
      skyBottom: '#1e3a5f',
      canopyDark: '#064e3b',
      canopyMid: '#047857',
      trunk: '#6b4c1e',
      grass: '#eab308',
      soil: '#713f12',
      tunnelBg: '#1a1408',
      tunnelBrick: '#543c12',
      ambientAccent: '#facc15',
    },
  };

  public render(ctx: CanvasRenderingContext2D, snap: JunglePitRenderSnapshot): void {
    const palette = JunglePitRendererService.BIOMES[snap.biome];
    const w = JunglePitConstants.WIDTH;
    const h = JunglePitConstants.HEIGHT;

    this.drawSkyAndJungle(ctx, palette, snap);
    this.drawGroundAndUnderground(ctx, palette, snap);
    this.drawPits(ctx, snap.screen.pits, snap.elapsedTime);
    this.drawLadders(ctx, snap);
    this.drawWalls(ctx, snap);
    this.drawCrocodiles(ctx, snap.screen.crocs, snap.elapsedTime);
    this.drawVines(ctx, snap.screen.vines, snap.elapsedTime);
    this.drawHazards(ctx, snap.screen.hazards, snap.elapsedTime);
    this.drawLogs(ctx, snap.logs);
    this.drawEnemies(ctx, snap.enemies, snap.elapsedTime);
    this.drawRelics(ctx, snap.screen.relics, snap.collectedRelics, snap.elapsedTime);

    if (snap.screen.hasGoal) {
      this.drawGoal(ctx, snap.screen.goalX ?? 700, snap.stageNumber === 10, snap.elapsedTime);
    }

    this.drawPlayer(ctx, snap.player, snap.elapsedTime);
    this.drawPopups(ctx, snap);

    if (snap.screenFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${snap.screenFlash * 0.35})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  private drawSkyAndJungle(
    ctx: CanvasRenderingContext2D,
    palette: BiomePalette,
    snap: JunglePitRenderSnapshot,
  ): void {
    const w = JunglePitConstants.WIDTH;
    const grad = ctx.createLinearGradient(0, 0, 0, JunglePitConstants.SURFACE_Y);
    grad.addColorStop(0, palette.skyTop);
    grad.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, JunglePitConstants.SURFACE_Y);

    // Sun / Moon orb
    ctx.save();
    ctx.fillStyle = palette.ambientAccent;
    ctx.globalAlpha = snap.biome === 'night' ? 0.85 : 0.35;
    ctx.beginPath();
    ctx.arc(690 - snap.screenIndex * 35, 76, snap.biome === 'night' ? 22 : 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Background tree trunks (classic Pitfall vertical rhythm)
    const offset = snap.screenIndex * 24;
    for (let i = 0; i < 6; i++) {
      const tx = ((((i * 155 + 48 - offset) % (w + 60)) + (w + 60)) % (w + 60)) - 30;
      ctx.fillStyle = palette.trunk;
      ctx.fillRect(tx, 34, 24, JunglePitConstants.SURFACE_Y - 34);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(tx + 16, 34, 8, JunglePitConstants.SURFACE_Y - 34);
    }

    // Lush layered top canopy
    ctx.fillStyle = palette.canopyDark;
    ctx.fillRect(0, 0, w, 46);
    ctx.fillStyle = palette.canopyMid;
    for (let x = -20; x < w + 40; x += 64) {
      ctx.beginPath();
      ctx.arc(x + ((snap.screenIndex * 13) % 32), 42, 36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Night fireflies or volcano embers
    if (snap.biome === 'night' || snap.biome === 'volcano' || snap.biome === 'temple') {
      ctx.fillStyle = palette.ambientAccent;
      for (let i = 0; i < 12; i++) {
        const fx = (i * 73 + snap.elapsedTime * (12 + (i % 3) * 6)) % w;
        const fy = 75 + ((i * 41) % 180) + Math.sin(snap.elapsedTime * 3 + i) * 8;
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(snap.elapsedTime * 4 + i * 1.3);
        ctx.fillRect(fx, fy, 3, 3);
      }
      ctx.globalAlpha = 1;
    }
  }

  private drawGroundAndUnderground(
    ctx: CanvasRenderingContext2D,
    palette: BiomePalette,
    snap: JunglePitRenderSnapshot,
  ): void {
    const w = JunglePitConstants.WIDTH;
    const h = JunglePitConstants.HEIGHT;

    // Surface grass + earth band
    ctx.fillStyle = palette.grass;
    ctx.fillRect(0, JunglePitConstants.SURFACE_Y, w, 10);
    ctx.fillStyle = palette.soil;
    ctx.fillRect(0, JunglePitConstants.SURFACE_Y + 10, w, 14);

    // Underground tunnel chamber
    ctx.fillStyle = palette.tunnelBg;
    ctx.fillRect(
      0,
      JunglePitConstants.UNDERGROUND_TOP,
      w,
      JunglePitConstants.UNDERGROUND_Y - JunglePitConstants.UNDERGROUND_TOP,
    );

    // Subtle underground brick pattern
    ctx.strokeStyle = palette.tunnelBrick;
    ctx.lineWidth = 1;
    for (
      let y = JunglePitConstants.UNDERGROUND_TOP + 16;
      y < JunglePitConstants.UNDERGROUND_Y;
      y += 22
    ) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Underground bedrock floor
    ctx.fillStyle = palette.tunnelBrick;
    ctx.fillRect(0, JunglePitConstants.UNDERGROUND_Y, w, h - JunglePitConstants.UNDERGROUND_Y);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(0, JunglePitConstants.UNDERGROUND_Y, w, 3);

    // Subtle screen number watermark in tunnel
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.font = '700 11px monospace';
    ctx.fillText(
      `SECTOR ${snap.stageNumber}-${snap.screenIndex + 1}`,
      14,
      JunglePitConstants.UNDERGROUND_Y + 18,
    );
  }

  private drawPits(
    ctx: CanvasRenderingContext2D,
    pits: readonly PitHazard[],
    elapsedTime: number,
  ): void {
    for (const pit of pits) {
      const bounds = JunglePitEngineService.getEffectivePitBounds(pit, elapsedTime);
      const pw = bounds.right - bounds.left;
      if (pw <= 2) {
        continue;
      }

      if (pit.kind === 'shaft') {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(bounds.left, JunglePitConstants.SURFACE_Y, pw, 26);
        continue;
      }

      // Outer rim
      ctx.fillStyle = '#020617';
      ctx.fillRect(bounds.left, JunglePitConstants.SURFACE_Y, pw, 22);

      if (pit.kind === 'water') {
        const waterGrad = ctx.createLinearGradient(
          0,
          JunglePitConstants.SURFACE_Y,
          0,
          JunglePitConstants.SURFACE_Y + 22,
        );
        waterGrad.addColorStop(0, '#0284c7');
        waterGrad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(bounds.left + 2, JunglePitConstants.SURFACE_Y + 2, pw - 4, 18);
        // Animated ripple
        ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
        for (let rx = bounds.left + 10; rx < bounds.right - 14; rx += 28) {
          const shift = Math.sin(elapsedTime * 4 + rx * 0.1) * 4;
          ctx.fillRect(rx + shift, JunglePitConstants.SURFACE_Y + 6, 12, 2);
        }
      } else if (pit.kind === 'quicksand') {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(bounds.left + 2, JunglePitConstants.SURFACE_Y + 2, pw - 4, 18);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(bounds.left + 6, JunglePitConstants.SURFACE_Y + 8, Math.max(0, pw - 12), 6);
      } else {
        // Tar pit
        ctx.fillStyle = '#111827';
        ctx.fillRect(bounds.left + 2, JunglePitConstants.SURFACE_Y + 2, pw - 4, 18);
        ctx.fillStyle = '#334155';
        const bubbleX = bounds.left + ((elapsedTime * 25) % Math.max(12, pw - 12)) + 6;
        ctx.beginPath();
        ctx.arc(bubbleX, JunglePitConstants.SURFACE_Y + 9, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawLadders(ctx: CanvasRenderingContext2D, snap: JunglePitRenderSnapshot): void {
    for (const ladder of snap.screen.ladders) {
      const top = JunglePitConstants.SURFACE_Y - 2;
      const bottom = JunglePitConstants.UNDERGROUND_Y;
      ctx.fillStyle = '#d97706';
      ctx.fillRect(ladder.x + 4, top, 4, bottom - top);
      ctx.fillRect(ladder.x + ladder.width - 8, top, 4, bottom - top);

      ctx.fillStyle = '#fbbf24';
      for (let y = top + 10; y < bottom - 6; y += 14) {
        ctx.fillRect(ladder.x + 6, y, ladder.width - 12, 3);
      }
    }
  }

  private drawWalls(ctx: CanvasRenderingContext2D, snap: JunglePitRenderSnapshot): void {
    for (const wall of snap.screen.walls) {
      const top =
        wall.layer === 'surface'
          ? JunglePitConstants.SURFACE_Y - 76
          : JunglePitConstants.UNDERGROUND_TOP;
      const height =
        wall.layer === 'surface'
          ? 76
          : JunglePitConstants.UNDERGROUND_Y - JunglePitConstants.UNDERGROUND_TOP;

      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(wall.x, top, wall.width, height);
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 1;
      for (let y = top + 12; y < top + height; y += 12) {
        ctx.beginPath();
        ctx.moveTo(wall.x, y);
        ctx.lineTo(wall.x + wall.width, y);
        ctx.stroke();
      }
    }
  }

  private drawCrocodiles(
    ctx: CanvasRenderingContext2D,
    crocs: readonly CrocodileConfig[],
    elapsedTime: number,
  ): void {
    for (const croc of crocs) {
      const open = JunglePitEngineService.isCrocMouthOpen(croc, elapsedTime);
      const y = JunglePitConstants.SURFACE_Y + 2;

      // Scaly body
      ctx.fillStyle = '#15803d';
      ctx.fillRect(croc.x, y, croc.width, 13);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(croc.x + 4, y - 2, croc.width - 8, 4);

      // Eyes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(croc.x + 8, y - 5, 5, 5);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(croc.x + 9, y - 4, 2, 3);

      // Open jaws + teeth warning
      if (open) {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(croc.x + 12, y);
        ctx.lineTo(croc.x + croc.width - 2, y - 16);
        ctx.lineTo(croc.x + croc.width - 2, y + 4);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#166534';
        ctx.beginPath();
        ctx.moveTo(croc.x + 10, y);
        ctx.lineTo(croc.x + croc.width, y - 20);
        ctx.lineTo(croc.x + croc.width, y - 13);
        ctx.closePath();
        ctx.fill();

        // White teeth
        ctx.fillStyle = '#f8fafc';
        for (let t = 0; t < 4; t++) {
          ctx.fillRect(croc.x + 20 + t * 9, y - 9 - t * 2, 3, 5);
        }
      }
    }
  }

  private drawVines(
    ctx: CanvasRenderingContext2D,
    vines: readonly VineConfig[],
    elapsedTime: number,
  ): void {
    for (const vine of vines) {
      const tip = JunglePitEngineService.getVineTip(vine, elapsedTime);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(vine.anchorX, 26);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();

      // Glowing grab knot
      ctx.fillStyle = '#bbf7d0';
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawHazards(
    ctx: CanvasRenderingContext2D,
    hazards: readonly StaticHazardConfig[],
    elapsedTime: number,
  ): void {
    for (const hazard of hazards) {
      const baseY = JunglePitConstants.SURFACE_Y;
      if (hazard.kind === 'fire') {
        // Wood base
        ctx.fillStyle = '#78350f';
        ctx.fillRect(hazard.x + 2, baseY - 6, hazard.width - 4, 6);
        // Animated outer & inner flame
        const flicker = Math.sin(elapsedTime * 16 + hazard.x) * 4;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(hazard.x + 2, baseY - 5);
        ctx.lineTo(hazard.x + hazard.width * 0.5, baseY - hazard.height - flicker);
        ctx.lineTo(hazard.x + hazard.width - 2, baseY - 5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(hazard.x + 7, baseY - 5);
        ctx.lineTo(hazard.x + hazard.width * 0.5, baseY - hazard.height * 0.65 - flicker * 0.5);
        ctx.lineTo(hazard.x + hazard.width - 7, baseY - 5);
        ctx.closePath();
        ctx.fill();
      } else {
        // Coiled snake with swaying hood
        const sway = Math.sin(elapsedTime * 6 + hazard.x) * 3;
        ctx.fillStyle = '#a3e635';
        ctx.fillRect(hazard.x + 2, baseY - 8, hazard.width - 4, 8);
        ctx.fillRect(hazard.x + 8 + sway, baseY - 20, 12, 14);
        ctx.fillStyle = '#14532d';
        ctx.fillRect(hazard.x + 11 + sway, baseY - 17, 3, 3);
        // Red tongue
        if (Math.sin(elapsedTime * 8) > 0) {
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(hazard.x + 3 + sway, baseY - 15, 6, 2);
        }
      }
    }
  }

  private drawLogs(ctx: CanvasRenderingContext2D, logs: readonly ActiveLogState[]): void {
    for (const log of logs) {
      const cy = JunglePitConstants.SURFACE_Y - log.radius;
      ctx.save();
      ctx.translate(log.x, cy);
      ctx.rotate(log.rotation);

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(0, 0, log.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, log.radius - 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(-log.radius + 2, 0);
      ctx.lineTo(log.radius - 2, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawEnemies(
    ctx: CanvasRenderingContext2D,
    enemies: readonly ActiveEnemyState[],
    elapsedTime: number,
  ): void {
    for (const enemy of enemies) {
      if (enemy.kind === 'scorpion') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(enemy.x - 12, enemy.y - 4, 22, 10);
        // Curved tail stinger
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(enemy.x + (enemy.dir > 0 ? -10 : 10), enemy.y - 2);
        ctx.lineTo(enemy.x + (enemy.dir > 0 ? -16 : 16), enemy.y - 14);
        ctx.lineTo(enemy.x + (enemy.dir > 0 ? -8 : 8), enemy.y - 16);
        ctx.stroke();
        // Legs
        ctx.fillStyle = '#cbd5e1';
        const legStep = Math.sin(elapsedTime * 18) * 2;
        ctx.fillRect(enemy.x - 8, enemy.y + 6 + legStep, 3, 5);
        ctx.fillRect(enemy.x, enemy.y + 6 - legStep, 3, 5);
        ctx.fillRect(enemy.x + 7, enemy.y + 6 + legStep, 3, 5);
      } else {
        // Cave bat with flapping wings
        const flap = Math.sin(elapsedTime * 18) * 8;
        ctx.fillStyle = '#a855f7';
        ctx.beginPath();
        ctx.moveTo(enemy.x, enemy.y);
        ctx.lineTo(enemy.x - 16, enemy.y - 6 + flap);
        ctx.lineTo(enemy.x - 8, enemy.y + 6);
        ctx.lineTo(enemy.x + 8, enemy.y + 6);
        ctx.lineTo(enemy.x + 16, enemy.y - 6 + flap);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#facc15';
        ctx.fillRect(enemy.x - 4, enemy.y - 2, 2, 2);
        ctx.fillRect(enemy.x + 2, enemy.y - 2, 2, 2);
      }
    }
  }

  private drawRelics(
    ctx: CanvasRenderingContext2D,
    relics: readonly RelicConfig[],
    collected: ReadonlySet<string>,
    elapsedTime: number,
  ): void {
    for (const relic of relics) {
      if (collected.has(relic.id)) {
        continue;
      }
      const bob = Math.sin(elapsedTime * 4.5 + relic.x) * 4;
      const y = relic.y + bob;

      // Radiant glow
      ctx.save();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(relic.x, y, 16, 0, Math.PI * 2);
      ctx.fill();

      if (relic.kind === 'gold') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(relic.x - 11, y - 6, 22, 12);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(relic.x - 8, y - 4, 16, 3);
      } else if (relic.kind === 'ring') {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(relic.x, y + 2, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(relic.x - 4, y - 10, 8, 6);
      } else if (relic.kind === 'chalice') {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(relic.x - 8, y - 9, 16, 9);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(relic.x - 3, y, 6, 6);
        ctx.fillRect(relic.x - 7, y + 6, 14, 3);
      } else {
        // Crown
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(relic.x - 11, y + 7);
        ctx.lineTo(relic.x - 11, y - 6);
        ctx.lineTo(relic.x - 4, y);
        ctx.lineTo(relic.x, y - 9);
        ctx.lineTo(relic.x + 4, y);
        ctx.lineTo(relic.x + 11, y - 6);
        ctx.lineTo(relic.x + 11, y + 7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawGoal(
    ctx: CanvasRenderingContext2D,
    goalX: number,
    isFinalIdol: boolean,
    elapsedTime: number,
  ): void {
    const baseY = JunglePitConstants.SURFACE_Y;
    const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 5);

    if (isFinalIdol) {
      // Pedestal + Radiant Golden Idol
      ctx.fillStyle = '#92400e';
      ctx.fillRect(goalX - 24, baseY - 22, 48, 22);
      ctx.fillStyle = `rgba(250, 204, 21, ${0.32 * pulse})`;
      ctx.beginPath();
      ctx.arc(goalX, baseY - 46, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.fillRect(goalX - 12, baseY - 58, 24, 36);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(goalX - 8, baseY - 68, 16, 12);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(goalX - 5, baseY - 64, 3, 3);
      ctx.fillRect(goalX + 2, baseY - 64, 3, 3);
      return;
    }

    // Ancient Neon Jungle Temple Archway
    ctx.fillStyle = '#334155';
    ctx.fillRect(goalX - 24, baseY - 74, 10, 74);
    ctx.fillRect(goalX + 14, baseY - 74, 10, 74);
    ctx.fillRect(goalX - 28, baseY - 82, 56, 12);

    ctx.fillStyle = `rgba(16, 185, 129, ${0.42 * pulse})`;
    ctx.fillRect(goalX - 14, baseY - 70, 28, 70);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(goalX - 4, baseY - 66, 8, 62);
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    player: PlayerState,
    elapsedTime: number,
  ): void {
    // Blink during invulnerability frames
    if (player.invulnTimer > 0 && Math.floor(elapsedTime * 16) % 2 === 0) {
      return;
    }

    const x = player.x;
    const y = player.y;
    const stride = player.grounded && Math.abs(player.vx) > 5 ? Math.sin(player.runCycle) * 6 : 0;

    ctx.save();
    // Pith explorer helmet
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 2, y, 20, 6);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(x + 5, y - 4, 14, 5);

    // Head
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(x + 6, y + 6, 12, 9);
    // Eye facing direction
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(player.facing > 0 ? x + 14 : x + 8, y + 8, 2, 3);

    // Explorer green tunic
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(x + 5, y + 15, 14, 14);
    // Leather belt
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 5, y + 25, 14, 3);

    // Arms (raised when swinging on vine or climbing)
    ctx.fillStyle = '#fed7aa';
    if (player.onVineIndex !== null || player.climbing) {
      ctx.fillRect(x + 1, y + 4, 4, 13);
      ctx.fillRect(x + 19, y + 4, 4, 13);
    } else {
      ctx.fillRect(x + 2, y + 16 + stride * 0.4, 3, 10);
      ctx.fillRect(x + 19, y + 16 - stride * 0.4, 3, 10);
    }

    // Legs & boots
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(x + 6 + stride * 0.5, y + 28, 5, 11);
    ctx.fillRect(x + 13 - stride * 0.5, y + 28, 5, 11);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x + 5 + stride * 0.5, y + 38, 6, 4);
    ctx.fillRect(x + 13 - stride * 0.5, y + 38, 6, 4);
    ctx.restore();
  }

  private drawPopups(ctx: CanvasRenderingContext2D, snap: JunglePitRenderSnapshot): void {
    ctx.save();
    ctx.font = '800 13px monospace';
    ctx.textAlign = 'center';
    for (const popup of snap.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, popup.life));
      ctx.fillStyle = popup.color;
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }
}
