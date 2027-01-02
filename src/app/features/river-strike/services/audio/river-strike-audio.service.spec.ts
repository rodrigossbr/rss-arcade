import { TestBed } from '@angular/core/testing';
import { RiverStrikeAudioService } from './river-strike-audio.service';

describe('RiverStrikeAudioService', () => {
  let service: RiverStrikeAudioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(RiverStrikeAudioService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should define all River Strike synth actions and toggle mute', () => {
    const defs = service.audioDefinitions();
    const actions = defs.actions.map((a) => a.action);

    expect(actions).toEqual([
      'shoot',
      'hit',
      'explode',
      'refuel',
      'lowFuel',
      'crash',
      'stageClear',
      'victory',
    ]);
    expect(service.isMuted()).toBe(false);
    service.toggleMute();
    expect(service.isMuted()).toBe(true);
  });
});
