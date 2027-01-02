import { TurboStageDefinition } from '../models/stage-definition.model';

export class TurboHorizonStagesData {
  public static readonly TOTAL_STAGES = 10;
  public static readonly STAGE_NUMBERS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  public static readonly STAGES: readonly TurboStageDefinition[] = [
    {
      stageNumber: 1,
      nameKey: 's1',
      targetOvertakes: 18,
      timeLimit: 55,
      maxCurve: 0.45,
      trafficDensity: 0.55,
      baseRivalSpeed: 105,
      weatherSequence: ['day', 'sunset'],
    },
    {
      stageNumber: 2,
      nameKey: 's2',
      targetOvertakes: 22,
      timeLimit: 58,
      maxCurve: 0.55,
      trafficDensity: 0.65,
      baseRivalSpeed: 112,
      weatherSequence: ['day', 'sunset', 'dawn'],
    },
    {
      stageNumber: 3,
      nameKey: 's3',
      targetOvertakes: 26,
      timeLimit: 60,
      maxCurve: 0.65,
      trafficDensity: 0.72,
      baseRivalSpeed: 118,
      weatherSequence: ['sunset', 'night'],
    },
    {
      stageNumber: 4,
      nameKey: 's4',
      targetOvertakes: 28,
      timeLimit: 62,
      maxCurve: 0.7,
      trafficDensity: 0.78,
      baseRivalSpeed: 122,
      weatherSequence: ['day', 'snow'],
    },
    {
      stageNumber: 5,
      nameKey: 's5',
      targetOvertakes: 32,
      timeLimit: 64,
      maxCurve: 0.78,
      trafficDensity: 0.85,
      baseRivalSpeed: 126,
      weatherSequence: ['dawn', 'fog', 'day'],
    },
    {
      stageNumber: 6,
      nameKey: 's6',
      targetOvertakes: 35,
      timeLimit: 66,
      maxCurve: 0.85,
      trafficDensity: 0.92,
      baseRivalSpeed: 132,
      weatherSequence: ['sunset', 'night', 'dawn'],
    },
    {
      stageNumber: 7,
      nameKey: 's7',
      targetOvertakes: 38,
      timeLimit: 68,
      maxCurve: 0.92,
      trafficDensity: 0.98,
      baseRivalSpeed: 136,
      weatherSequence: ['snow', 'fog', 'night'],
    },
    {
      stageNumber: 8,
      nameKey: 's8',
      targetOvertakes: 42,
      timeLimit: 70,
      maxCurve: 1.0,
      trafficDensity: 1.05,
      baseRivalSpeed: 142,
      weatherSequence: ['day', 'sunset', 'night', 'dawn'],
    },
    {
      stageNumber: 9,
      nameKey: 's9',
      targetOvertakes: 46,
      timeLimit: 74,
      maxCurve: 1.08,
      trafficDensity: 1.12,
      baseRivalSpeed: 148,
      weatherSequence: ['snow', 'night', 'fog', 'sunset'],
    },
    {
      stageNumber: 10,
      nameKey: 's10',
      targetOvertakes: 50,
      timeLimit: 78,
      maxCurve: 1.15,
      trafficDensity: 1.2,
      baseRivalSpeed: 154,
      weatherSequence: ['day', 'sunset', 'night', 'snow', 'fog', 'dawn'],
    },
  ];

  public static getStage(stageNumber: number): TurboStageDefinition {
    const clamped = Math.max(1, Math.min(this.TOTAL_STAGES, Math.floor(stageNumber)));
    return this.STAGES[clamped - 1];
  }
}
