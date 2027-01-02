import { TestBed } from '@angular/core/testing';
import { TurboHorizonAudioService } from './turbo-horizon-audio.service';

describe('TurboHorizonAudioService', () => {
  let service: TurboHorizonAudioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TurboHorizonAudioService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should define all Turbo Horizon synth actions and toggle mute', () => {
    const actions = service.audioDefinitions().actions.map((item) => item.action);
    expect(actions).toEqual([
      'overtake',
      'crash',
      'boost',
      'stageClear',
      'victory',
      'gameOver',
      'lowTime',
    ]);
    expect(service.isMuted()).toBe(false);
    service.startEngine();
    service.updateEngine(240, true, false);
    service.toggleMute();
    expect(service.isMuted()).toBe(true);
    service.updateEngine(180, false, true);
    service.stopEngine();
  });
});
