import { Injectable } from '@angular/core';
import { TurboHorizonConstants } from '../../models/turbo-constants.model';
import { TurboRenderSnapshot } from '../../models/render-snapshot.model';
import { TurboWeather } from '../../models/weather.model';

interface WeatherTheme {
  skyTop: string;
  skyBottom: string;
  hill: string;
  groundA: string;
  groundB: string;
  roadA: string;
  roadB: string;
  rumbleA: string;
  rumbleB: string;
  sunColor: string;
}

const WEATHER_THEMES: Record<TurboWeather, WeatherTheme> = {
  day: {
    skyTop: '#0284c7',
    skyBottom: '#7dd3fc',
    hill: '#065f46',
    groundA: '#15803d',
    groundB: '#166534',
    roadA: '#334155',
    roadB: '#283548',
    rumbleA: '#ef4444',
    rumbleB: '#f8fafc',
    sunColor: '#fde047',
  },
  sunset: {
    skyTop: '#4c1d95',
    skyBottom: '#f97316',
    hill: '#451a03',
    groundA: '#78350f',
    groundB: '#451a03',
    roadA: '#1f2937',
    roadB: '#111827',
    rumbleA: '#fb923c',
    rumbleB: '#fef3c7',
    sunColor: '#fb923c',
  },
  night: {
    skyTop: '#020617',
    skyBottom: '#0f172a',
    hill: '#0f172a',
    groundA: '#0b1120',
    groundB: '#060a14',
    roadA: '#1e293b',
    roadB: '#0f172a',
    rumbleA: '#f43f5e',
    rumbleB: '#64748b',
    sunColor: '#e2e8f0',
  },
  snow: {
    skyTop: '#334155',
    skyBottom: '#cbd5e1',
    hill: '#64748b',
    groundA: '#e2e8f0',
    groundB: '#cbd5e1',
    roadA: '#475569',
    roadB: '#3b4a5e',
    rumbleA: '#0ea5e9',
    rumbleB: '#ffffff',
    sunColor: '#f8fafc',
  },
  fog: {
    skyTop: '#475569',
    skyBottom: '#94a3b8',
    hill: '#64748b',
    groundA: '#4b5563',
    groundB: '#374151',
    roadA: '#334155',
    roadB: '#2d3748',
    rumbleA: '#fbbf24',
    rumbleB: '#cbd5e1',
    sunColor: '#cbd5e1',
  },
  dawn: {
    skyTop: '#1e3a8a',
    skyBottom: '#f472b6',
    hill: '#1e1b4b',
    groundA: '#065f46',
    groundB: '#064e3b',
    roadA: '#334155',
    roadB: '#1e293b',
    rumbleA: '#fb7185',
    rumbleB: '#f8fafc',
    sunColor: '#fde68a',
  },
};

@Injectable({
  providedIn: 'root',
})
export class TurboHorizonRendererService {
  public render(ctx: CanvasRenderingContext2D, snapshot: TurboRenderSnapshot): void {
    const { width, height } = ctx.canvas;
    const horizonY = TurboHorizonConstants.HORIZON_Y;
    const theme = WEATHER_THEMES[snapshot.weather];

    ctx.save();
    if (snapshot.shakeTimer > 0) {
      const mag = Math.min(8, snapshot.shakeTimer * 20);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // Sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Stars at night
    if (snapshot.weather === 'night') {
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 97 + 23) % width;
        const sy = (i * 41 + 11) % (horizonY - 28);
        ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.5, i % 3 === 0 ? 2 : 1.5);
      }
    }

    // Sun / Moon
    const sunX = width * 0.5 - snapshot.curve * 60;
    const sunY =
      snapshot.weather === 'sunset' || snapshot.weather === 'dawn' ? horizonY - 26 : horizonY - 82;
    ctx.fillStyle = theme.sunColor;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
    ctx.fill();

    // Parallax mountain ridge
    ctx.fillStyle = theme.hill;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    const hillShift = snapshot.curve * 38;
    for (let x = 0; x <= width + 40; x += 40) {
      const peak = 18 + Math.abs(Math.sin((x + hillShift) * 0.012)) * 42;
      ctx.lineTo(x, horizonY - peak);
    }
    ctx.lineTo(width, horizonY);
    ctx.closePath();
    ctx.fill();

    // Perspective road strips
    const strips = TurboHorizonConstants.ROAD_STRIPS;
    const roadHeight = height - horizonY;
    for (let i = 0; i < strips; i++) {
      const t0 = i / strips;
      const t1 = (i + 1) / strips;
      const y0 = horizonY + Math.pow(t0, 1.45) * roadHeight;
      const y1 = horizonY + Math.pow(t1, 1.45) * roadHeight + 1;
      const depth = t0;

      const stripePhase = Math.floor((snapshot.roadDistance * 0.35 + (1 - depth) * 14) % 2);
      const isAlt = stripePhase === 0;

      const roadCenter =
        width * 0.5 +
        snapshot.curve * Math.pow(1 - depth, 1.8) * 150 -
        snapshot.playerX * depth * 175;
      const halfRoad = 28 + depth * 290;
      const rumbleW = 5 + depth * 22;

      // Ground shoulder
      ctx.fillStyle = isAlt ? theme.groundA : theme.groundB;
      ctx.fillRect(0, y0, width, y1 - y0);

      // Rumble strips
      ctx.fillStyle = isAlt ? theme.rumbleA : theme.rumbleB;
      ctx.fillRect(roadCenter - halfRoad - rumbleW, y0, halfRoad * 2 + rumbleW * 2, y1 - y0);

      // Asphalt
      ctx.fillStyle = isAlt ? theme.roadA : theme.roadB;
      ctx.fillRect(roadCenter - halfRoad, y0, halfRoad * 2, y1 - y0);

      // Lane dashes
      if (isAlt) {
        const dashW = Math.max(2, 2 + depth * 5);
        ctx.fillStyle = snapshot.weather === 'snow' ? '#94a3b8' : '#f8fafc';
        ctx.fillRect(roadCenter - halfRoad * 0.34 - dashW * 0.5, y0, dashW, y1 - y0);
        ctx.fillRect(roadCenter + halfRoad * 0.34 - dashW * 0.5, y0, dashW, y1 - y0);
      }
    }

    // Rivals (sorted far -> near)
    const sorted = [...snapshot.rivals].sort((a, b) => a.z - b.z);
    for (const car of sorted) {
      if (snapshot.weather === 'fog' && car.z < 0.22) {
        continue;
      }
      const depth = Math.max(0, Math.min(1.15, car.z));
      const y = horizonY + Math.pow(depth, 1.45) * roadHeight;
      const roadCenter =
        width * 0.5 +
        snapshot.curve * Math.pow(1 - Math.min(1, depth), 1.8) * 150 -
        snapshot.playerX * depth * 175;
      const halfRoad = 28 + depth * 290;
      const cx = roadCenter + car.laneX * halfRoad;
      const scale = 0.14 + depth * 0.95;

      const alpha = snapshot.weather === 'fog' ? Math.min(1, (car.z - 0.18) * 2.2) : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      this.drawRivalCar(ctx, cx, y, scale, car.color, snapshot.weather === 'night');
      ctx.restore();
    }

    // Night headlight cones from player car
    if (snapshot.weather === 'night') {
      const cone = ctx.createLinearGradient(0, height - 60, 0, horizonY + 10);
      cone.addColorStop(0, 'rgba(254, 249, 195, 0.34)');
      cone.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(width * 0.5 - 32, height - 56);
      ctx.lineTo(width * 0.5 - 150, horizonY + 25);
      ctx.lineTo(width * 0.5 + 150, horizonY + 25);
      ctx.lineTo(width * 0.5 + 32, height - 56);
      ctx.closePath();
      ctx.fill();
    }

    // Player car
    this.drawPlayerCar(ctx, width * 0.5, height - 48, snapshot);

    // Snowflakes
    if (snapshot.weather === 'snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 42; i++) {
        const fx = (i * 73 + snapshot.elapsed * (35 + (i % 5) * 12)) % width;
        const fy = (i * 59 + snapshot.elapsed * (95 + (i % 4) * 24)) % height;
        ctx.beginPath();
        ctx.arc(fx, fy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Fog mist band
    if (snapshot.weather === 'fog') {
      const fog = ctx.createLinearGradient(0, horizonY - 40, 0, horizonY + 140);
      fog.addColorStop(0, 'rgba(203, 213, 225, 0.72)');
      fog.addColorStop(1, 'rgba(203, 213, 225, 0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, horizonY - 40, width, 180);
    }

    ctx.restore();
  }

  private drawRivalCar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    bottomY: number,
    scale: number,
    color: string,
    isNight: boolean,
  ): void {
    const w = 62 * scale;
    const h = 34 * scale;
    ctx.fillStyle = isNight ? '#1e293b' : color;
    ctx.fillRect(cx - w * 0.5, bottomY - h, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - w * 0.36, bottomY - h * 0.92, w * 0.72, h * 0.38);

    // Taillights
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - w * 0.44, bottomY - h * 0.4, w * 0.18, Math.max(2, h * 0.16));
    ctx.fillRect(cx + w * 0.26, bottomY - h * 0.4, w * 0.18, Math.max(2, h * 0.16));
  }

  private drawPlayerCar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    snapshot: TurboRenderSnapshot,
  ): void {
    if (snapshot.invulnTimer > 0 && Math.floor(snapshot.invulnTimer * 12) % 2 === 0) {
      return;
    }
    const bounce = snapshot.offRoad ? Math.sin(snapshot.elapsed * 45) * 3 : 0;

    ctx.save();
    ctx.translate(cx, cy + bounce);
    ctx.rotate(snapshot.steerAngle);

    // Wheels
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-44, 4, 14, 24);
    ctx.fillRect(30, 4, 14, 24);

    // Body
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(-38, -8, 76, 30);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-10, -8, 20, 30);

    // Cabin / wing
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-26, -22, 52, 16);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-40, 14, 80, 6);

    // Brake lights
    ctx.fillStyle = snapshot.braking ? '#ff1f1f' : '#991b1b';
    ctx.fillRect(-34, 2, 14, 7);
    ctx.fillRect(20, 2, 14, 7);

    // Turbo flames
    if (snapshot.boosting) {
      const flame = 10 + Math.random() * 10;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-22, 22);
      ctx.lineTo(-14, 22);
      ctx.lineTo(-18, 22 + flame);
      ctx.moveTo(14, 22);
      ctx.lineTo(22, 22);
      ctx.lineTo(18, 22 + flame);
      ctx.fill();
    }

    ctx.restore();
  }
}
