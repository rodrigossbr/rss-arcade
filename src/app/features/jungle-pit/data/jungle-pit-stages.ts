import {
  JunglePitConstants,
  JunglePitScreenDef,
  JunglePitStageDef,
} from '../models/jungle-pit.model';

export class JunglePitStageCatalog {
  private static readonly STAGES: readonly JunglePitStageDef[] = [
    // STAGE 1 — Jungle Edge: Simple pits, rolling logs, first relics
    {
      stageNumber: 1,
      biome: 'day',
      timeLimit: 75,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 350, width: 82, kind: 'tar' }],
          logs: [{ id: 's1-l1', speed: 120, startX: 680, radius: 13 }],
          relics: [
            {
              id: 's1-r1',
              x: 390,
              y: JunglePitConstants.SURFACE_Y - 78,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 240, width: 84, kind: 'tar' },
            { x: 520, width: 88, kind: 'tar' },
          ],
          logs: [{ id: 's1-l2', speed: 135, startX: 740, radius: 13 }],
          relics: [
            {
              id: 's1-r2',
              x: 410,
              y: JunglePitConstants.SURFACE_Y - 32,
              layer: 'surface',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 390, width: 92, kind: 'tar' }],
          logs: [
            { id: 's1-l3a', speed: 145, startX: 500, radius: 13 },
            { id: 's1-l3b', speed: 145, startX: 820, radius: 13 },
          ],
          relics: [
            {
              id: 's1-r3',
              x: 610,
              y: JunglePitConstants.SURFACE_Y - 68,
              layer: 'surface',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 270, width: 88, kind: 'tar' }],
          logs: [{ id: 's1-l4', speed: 150, startX: 620, radius: 13 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 2 — Vine River: Wide tar lakes + pendulum vines
    {
      stageNumber: 2,
      biome: 'day',
      timeLimit: 75,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 270, width: 220, kind: 'water' }],
          vines: [{ anchorX: 380, length: 192, maxAngle: 0.68, speed: 2.0, phase: 0 }],
          relics: [
            {
              id: 's2-r1',
              x: 380,
              y: 190,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 260, width: 240, kind: 'tar' }],
          vines: [{ anchorX: 380, length: 195, maxAngle: 0.72, speed: 2.15, phase: 1.1 }],
          logs: [{ id: 's2-l1', speed: 140, startX: 720, radius: 13 }],
          relics: [
            {
              id: 's2-r2',
              x: 640,
              y: JunglePitConstants.SURFACE_Y - 32,
              layer: 'surface',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 180, width: 170, kind: 'water' },
            { x: 460, width: 180, kind: 'water' },
          ],
          vines: [
            { anchorX: 265, length: 190, maxAngle: 0.66, speed: 2.2, phase: 0.3 },
            { anchorX: 550, length: 190, maxAngle: 0.66, speed: 2.2, phase: 2.1 },
          ],
          relics: [
            {
              id: 's2-r3',
              x: 405,
              y: JunglePitConstants.SURFACE_Y - 34,
              layer: 'surface',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 250, width: 220, kind: 'tar' }],
          vines: [{ anchorX: 360, length: 192, maxAngle: 0.7, speed: 2.3, phase: 0.7 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 3 — Crocodile Swamp: 3 snapping crocodiles over wide lagoons
    {
      stageNumber: 3,
      biome: 'swamp',
      timeLimit: 80,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 220, width: 320, kind: 'water' }],
          crocs: [
            { x: 268, width: 58, cycleSpeed: 1.55, phase: 0 },
            { x: 356, width: 58, cycleSpeed: 1.55, phase: 0 },
            { x: 444, width: 58, cycleSpeed: 1.55, phase: 0 },
          ],
          relics: [
            {
              id: 's3-r1',
              x: 385,
              y: JunglePitConstants.SURFACE_Y - 76,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 210, width: 330, kind: 'water' }],
          crocs: [
            { x: 258, width: 58, cycleSpeed: 1.75, phase: 0 },
            { x: 348, width: 58, cycleSpeed: 1.75, phase: 1.2 },
            { x: 438, width: 58, cycleSpeed: 1.75, phase: 2.4 },
          ],
          logs: [{ id: 's3-l1', speed: 145, startX: 750, radius: 13 }],
          relics: [
            {
              id: 's3-r2',
              x: 645,
              y: JunglePitConstants.SURFACE_Y - 34,
              layer: 'surface',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 170, width: 220, kind: 'water' },
            { x: 470, width: 175, kind: 'tar' },
          ],
          crocs: [
            { x: 215, width: 58, cycleSpeed: 1.85, phase: 0.4 },
            { x: 300, width: 58, cycleSpeed: 1.85, phase: 0.4 },
          ],
          vines: [{ anchorX: 558, length: 192, maxAngle: 0.68, speed: 2.25, phase: 0.5 }],
          relics: [
            {
              id: 's3-r3',
              x: 425,
              y: JunglePitConstants.SURFACE_Y - 68,
              layer: 'surface',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 220, width: 310, kind: 'water' }],
          crocs: [
            { x: 265, width: 58, cycleSpeed: 1.95, phase: 0 },
            { x: 350, width: 58, cycleSpeed: 1.95, phase: 0.9 },
            { x: 435, width: 58, cycleSpeed: 1.95, phase: 1.8 },
          ],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 4 — Lost Tunnels: Ladders, surface brick walls & underground scorpions
    {
      stageNumber: 4,
      biome: 'cavern',
      timeLimit: 85,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [
            { x: 165, width: 56, kind: 'shaft' },
            { x: 575, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 175, width: 36 },
            { x: 585, width: 36 },
          ],
          walls: [{ x: 380, width: 36, layer: 'surface' }],
          enemies: [
            {
              id: 's4-e1',
              kind: 'scorpion',
              minX: 255,
              maxX: 525,
              speed: 90,
              startX: 440,
            },
          ],
          relics: [
            {
              id: 's4-r1',
              x: 398,
              y: JunglePitConstants.UNDERGROUND_Y - 34,
              layer: 'underground',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 150, width: 56, kind: 'shaft' },
            { x: 330, width: 100, kind: 'tar' },
            { x: 600, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 160, width: 36 },
            { x: 610, width: 36 },
          ],
          enemies: [
            {
              id: 's4-e2',
              kind: 'scorpion',
              minX: 245,
              maxX: 550,
              speed: 105,
              startX: 380,
            },
          ],
          relics: [
            {
              id: 's4-r2',
              x: 380,
              y: JunglePitConstants.UNDERGROUND_Y - 34,
              layer: 'underground',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 170, width: 56, kind: 'shaft' },
            { x: 565, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 180, width: 36 },
            { x: 575, width: 36 },
          ],
          walls: [{ x: 375, width: 36, layer: 'surface' }],
          enemies: [
            {
              id: 's4-e3a',
              kind: 'scorpion',
              minX: 250,
              maxX: 400,
              speed: 100,
              startX: 320,
            },
            {
              id: 's4-e3b',
              kind: 'scorpion',
              minX: 420,
              maxX: 545,
              speed: 112,
              startX: 510,
            },
          ],
          relics: [
            {
              id: 's4-r3',
              x: 410,
              y: JunglePitConstants.UNDERGROUND_Y - 34,
              layer: 'underground',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 185, width: 56, kind: 'shaft' },
            { x: 470, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 195, width: 36 },
            { x: 480, width: 36 },
          ],
          walls: [{ x: 330, width: 36, layer: 'surface' }],
          enemies: [
            {
              id: 's4-e4',
              kind: 'scorpion',
              minX: 260,
              maxX: 455,
              speed: 115,
              startX: 410,
            },
          ],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 5 — Serpent Trail: Campfires, snakes & faster rolling logs
    {
      stageNumber: 5,
      biome: 'dusk',
      timeLimit: 75,
      screens: [
        JunglePitStageCatalog.screen({
          hazards: [
            { x: 265, kind: 'fire', width: 28, height: 30 },
            { x: 500, kind: 'snake', width: 34, height: 24 },
          ],
          logs: [{ id: 's5-l1', speed: 155, startX: 740, radius: 13 }],
          relics: [
            {
              id: 's5-r1',
              x: 390,
              y: JunglePitConstants.SURFACE_Y - 36,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 330, width: 94, kind: 'tar' }],
          hazards: [
            { x: 215, kind: 'snake', width: 34, height: 24 },
            { x: 530, kind: 'fire', width: 28, height: 30 },
          ],
          logs: [{ id: 's5-l2', speed: 165, startX: 720, radius: 13 }],
          relics: [
            {
              id: 's5-r2',
              x: 377,
              y: JunglePitConstants.SURFACE_Y - 82,
              layer: 'surface',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          hazards: [
            { x: 230, kind: 'fire', width: 28, height: 30 },
            { x: 400, kind: 'snake', width: 34, height: 24 },
            { x: 575, kind: 'fire', width: 28, height: 30 },
          ],
          logs: [
            { id: 's5-l3a', speed: 165, startX: 480, radius: 13 },
            { id: 's5-l3b', speed: 165, startX: 830, radius: 13 },
          ],
          relics: [
            {
              id: 's5-r3',
              x: 495,
              y: JunglePitConstants.SURFACE_Y - 72,
              layer: 'surface',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 270, width: 185, kind: 'tar' }],
          vines: [{ anchorX: 362, length: 192, maxAngle: 0.7, speed: 2.35, phase: 0.2 }],
          hazards: [{ x: 540, kind: 'snake', width: 34, height: 24 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 6 — Canopy Crossing: Double chained vines over giant ravines
    {
      stageNumber: 6,
      biome: 'day',
      timeLimit: 80,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 170, width: 420, kind: 'water' }],
          vines: [
            { anchorX: 290, length: 192, maxAngle: 0.68, speed: 2.15, phase: 0 },
            { anchorX: 465, length: 192, maxAngle: 0.68, speed: 2.15, phase: 2.5 },
          ],
          relics: [
            {
              id: 's6-r1',
              x: 380,
              y: 178,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 160, width: 440, kind: 'tar' }],
          vines: [
            { anchorX: 280, length: 194, maxAngle: 0.72, speed: 2.3, phase: 0.5 },
            { anchorX: 470, length: 194, maxAngle: 0.72, speed: 2.3, phase: 3.1 },
          ],
          hazards: [{ x: 645, kind: 'fire', width: 28, height: 30 }],
          relics: [
            {
              id: 's6-r2',
              x: 375,
              y: 185,
              layer: 'surface',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 165, width: 215, kind: 'water' },
            { x: 455, width: 215, kind: 'water' },
          ],
          vines: [
            { anchorX: 272, length: 190, maxAngle: 0.7, speed: 2.35, phase: 0.2 },
            { anchorX: 562, length: 190, maxAngle: 0.7, speed: 2.35, phase: 1.9 },
          ],
          hazards: [{ x: 412, kind: 'snake', width: 34, height: 24 }],
          relics: [
            {
              id: 's6-r3',
              x: 418,
              y: JunglePitConstants.SURFACE_Y - 76,
              layer: 'surface',
              kind: 'crown',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 165, width: 415, kind: 'water' }],
          vines: [
            { anchorX: 285, length: 192, maxAngle: 0.7, speed: 2.4, phase: 0 },
            { anchorX: 460, length: 192, maxAngle: 0.7, speed: 2.4, phase: 2.7 },
          ],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 7 — Catacombs: Vertical alternating surface & underground routes
    {
      stageNumber: 7,
      biome: 'cavern',
      timeLimit: 90,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [
            { x: 155, width: 56, kind: 'shaft' },
            { x: 580, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 165, width: 36 },
            { x: 590, width: 36 },
          ],
          walls: [{ x: 370, width: 38, layer: 'surface' }],
          enemies: [
            { id: 's7-e1', kind: 'scorpion', minX: 245, maxX: 530, speed: 120, startX: 470 },
          ],
          relics: [
            {
              id: 's7-r1',
              x: 385,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 160, width: 56, kind: 'shaft' },
            { x: 400, width: 56, kind: 'shaft' },
            { x: 615, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 170, width: 36 },
            { x: 410, width: 36 },
            { x: 625, width: 36 },
          ],
          walls: [
            { x: 290, width: 34, layer: 'surface' },
            { x: 515, width: 34, layer: 'underground' },
          ],
          hazards: [{ x: 515, kind: 'fire', width: 28, height: 30 }],
          enemies: [
            { id: 's7-e2', kind: 'scorpion', minX: 235, maxX: 390, speed: 115, startX: 340 },
          ],
          relics: [
            {
              id: 's7-r2',
              x: 310,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 155, width: 56, kind: 'shaft' },
            { x: 590, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 165, width: 36 },
            { x: 600, width: 36 },
          ],
          walls: [{ x: 375, width: 38, layer: 'surface' }],
          enemies: [
            {
              id: 's7-e3a',
              kind: 'bat',
              minX: 230,
              maxX: 540,
              speed: 135,
              startX: 480,
              yOffset: -54,
            },
            { id: 's7-e3b', kind: 'scorpion', minX: 255, maxX: 530, speed: 115, startX: 310 },
          ],
          relics: [
            {
              id: 's7-r3',
              x: 390,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 160, width: 56, kind: 'shaft' },
            { x: 505, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 170, width: 36 },
            { x: 515, width: 36 },
          ],
          walls: [{ x: 340, width: 36, layer: 'surface' }],
          enemies: [
            {
              id: 's7-e4',
              kind: 'bat',
              minX: 230,
              maxX: 485,
              speed: 145,
              startX: 420,
              yOffset: -52,
            },
          ],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 8 — Night Jungle: Moonlit swamp, faster crocs & cave bats
    {
      stageNumber: 8,
      biome: 'night',
      timeLimit: 80,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 215, width: 325, kind: 'water' }],
          crocs: [
            { x: 262, width: 58, cycleSpeed: 2.15, phase: 0 },
            { x: 350, width: 58, cycleSpeed: 2.15, phase: 1.0 },
            { x: 438, width: 58, cycleSpeed: 2.15, phase: 2.0 },
          ],
          logs: [{ id: 's8-l1', speed: 175, startX: 750, radius: 13 }],
          relics: [
            {
              id: 's8-r1',
              x: 378,
              y: JunglePitConstants.SURFACE_Y - 78,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 165, width: 56, kind: 'shaft' },
            { x: 580, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 175, width: 36 },
            { x: 590, width: 36 },
          ],
          walls: [{ x: 370, width: 36, layer: 'surface' }],
          enemies: [
            {
              id: 's8-e1',
              kind: 'bat',
              minX: 235,
              maxX: 540,
              speed: 155,
              startX: 480,
              yOffset: -52,
            },
            { id: 's8-e2', kind: 'scorpion', minX: 250, maxX: 530, speed: 125, startX: 300 },
          ],
          relics: [
            {
              id: 's8-r2',
              x: 390,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'ring',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 250, width: 240, kind: 'tar' }],
          vines: [{ anchorX: 370, length: 194, maxAngle: 0.72, speed: 2.55, phase: 0.8 }],
          hazards: [
            { x: 170, kind: 'fire', width: 28, height: 30 },
            { x: 560, kind: 'snake', width: 34, height: 24 },
          ],
          relics: [
            {
              id: 's8-r3',
              x: 370,
              y: 184,
              layer: 'surface',
              kind: 'crown',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 215, width: 315, kind: 'water' }],
          crocs: [
            { x: 262, width: 58, cycleSpeed: 2.25, phase: 0.3 },
            { x: 350, width: 58, cycleSpeed: 2.25, phase: 1.4 },
            { x: 438, width: 58, cycleSpeed: 2.25, phase: 2.5 },
          ],
          hazards: [{ x: 580, kind: 'fire', width: 28, height: 30 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 9 — Volcano Trail: Pulsing quicksand, fires, snakes & fast logs
    {
      stageNumber: 9,
      biome: 'volcano',
      timeLimit: 80,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [
            {
              x: 220,
              width: 150,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 1.8,
              pulsePhase: 0,
            },
            {
              x: 470,
              width: 150,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 1.8,
              pulsePhase: 2.0,
            },
          ],
          logs: [{ id: 's9-l1', speed: 185, startX: 750, radius: 13 }],
          relics: [
            {
              id: 's9-r1',
              x: 420,
              y: JunglePitConstants.SURFACE_Y - 36,
              layer: 'surface',
              kind: 'gold',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            {
              x: 245,
              width: 215,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 2.0,
              pulsePhase: 0.5,
            },
          ],
          vines: [{ anchorX: 352, length: 192, maxAngle: 0.72, speed: 2.5, phase: 0 }],
          hazards: [
            { x: 165, kind: 'fire', width: 28, height: 30 },
            { x: 550, kind: 'snake', width: 34, height: 24 },
          ],
          relics: [
            {
              id: 's9-r2',
              x: 352,
              y: 182,
              layer: 'surface',
              kind: 'chalice',
              points: 500,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 155, width: 56, kind: 'shaft' },
            { x: 585, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 165, width: 36 },
            { x: 595, width: 36 },
          ],
          walls: [{ x: 370, width: 38, layer: 'surface' }],
          enemies: [
            { id: 's9-e1', kind: 'scorpion', minX: 240, maxX: 400, speed: 130, startX: 310 },
            { id: 's9-e2', kind: 'scorpion', minX: 415, maxX: 550, speed: 135, startX: 500 },
            {
              id: 's9-e3',
              kind: 'bat',
              minX: 240,
              maxX: 540,
              speed: 160,
              startX: 470,
              yOffset: -54,
            },
          ],
          relics: [
            {
              id: 's9-r3',
              x: 390,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'crown',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            {
              x: 250,
              width: 170,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 2.1,
              pulsePhase: 1.1,
            },
          ],
          hazards: [
            { x: 165, kind: 'snake', width: 34, height: 24 },
            { x: 510, kind: 'fire', width: 28, height: 30 },
          ],
          logs: [{ id: 's9-l4', speed: 190, startX: 740, radius: 13 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },

    // STAGE 10 — The Golden Temple: Grand finale combining every mechanic!
    {
      stageNumber: 10,
      biome: 'temple',
      timeLimit: 95,
      screens: [
        JunglePitStageCatalog.screen({
          pits: [{ x: 170, width: 410, kind: 'tar' }],
          vines: [
            { anchorX: 288, length: 192, maxAngle: 0.72, speed: 2.55, phase: 0 },
            { anchorX: 462, length: 192, maxAngle: 0.72, speed: 2.55, phase: 2.7 },
          ],
          relics: [
            {
              id: 's10-r1',
              x: 375,
              y: 178,
              layer: 'surface',
              kind: 'crown',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [{ x: 215, width: 325, kind: 'water' }],
          crocs: [
            { x: 262, width: 58, cycleSpeed: 2.35, phase: 0 },
            { x: 350, width: 58, cycleSpeed: 2.35, phase: 1.1 },
            { x: 438, width: 58, cycleSpeed: 2.35, phase: 2.2 },
          ],
          logs: [{ id: 's10-l1', speed: 190, startX: 750, radius: 13 }],
          hazards: [{ x: 590, kind: 'snake', width: 34, height: 24 }],
          relics: [
            {
              id: 's10-r2',
              x: 378,
              y: JunglePitConstants.SURFACE_Y - 82,
              layer: 'surface',
              kind: 'chalice',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            { x: 155, width: 56, kind: 'shaft' },
            { x: 585, width: 56, kind: 'shaft' },
          ],
          ladders: [
            { x: 165, width: 36 },
            { x: 595, width: 36 },
          ],
          walls: [{ x: 370, width: 38, layer: 'surface' }],
          enemies: [
            { id: 's10-e1', kind: 'scorpion', minX: 245, maxX: 405, speed: 135, startX: 330 },
            { id: 's10-e2', kind: 'scorpion', minX: 420, maxX: 550, speed: 140, startX: 500 },
            {
              id: 's10-e3',
              kind: 'bat',
              minX: 240,
              maxX: 545,
              speed: 165,
              startX: 470,
              yOffset: -54,
            },
          ],
          relics: [
            {
              id: 's10-r3',
              x: 390,
              y: JunglePitConstants.UNDERGROUND_Y - 36,
              layer: 'underground',
              kind: 'ring',
              points: 750,
            },
          ],
        }),
        JunglePitStageCatalog.screen({
          pits: [
            {
              x: 190,
              width: 165,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 2.2,
              pulsePhase: 0,
            },
            {
              x: 420,
              width: 165,
              kind: 'quicksand',
              pulsing: true,
              pulseSpeed: 2.2,
              pulsePhase: 1.8,
            },
          ],
          vines: [{ anchorX: 502, length: 192, maxAngle: 0.7, speed: 2.5, phase: 0.4 }],
          hazards: [{ x: 378, kind: 'fire', width: 28, height: 30 }],
          hasGoal: true,
          goalX: 700,
        }),
      ],
    },
  ];

  public static getStage(stageNumber: number): JunglePitStageDef {
    const clamped = Math.max(1, Math.min(JunglePitStageCatalog.STAGES.length, stageNumber));
    return JunglePitStageCatalog.STAGES[clamped - 1];
  }

  public static getAllStages(): readonly JunglePitStageDef[] {
    return JunglePitStageCatalog.STAGES;
  }

  public static countStageRelics(stage: JunglePitStageDef): number {
    return stage.screens.reduce((total, screen) => total + screen.relics.length, 0);
  }

  private static screen(partial: Partial<JunglePitScreenDef>): JunglePitScreenDef {
    return {
      pits: partial.pits ?? [],
      vines: partial.vines ?? [],
      crocs: partial.crocs ?? [],
      logs: partial.logs ?? [],
      hazards: partial.hazards ?? [],
      enemies: partial.enemies ?? [],
      ladders: partial.ladders ?? [],
      walls: partial.walls ?? [],
      relics: partial.relics ?? [],
      hasGoal: partial.hasGoal ?? false,
      goalX: partial.goalX,
    };
  }
}
