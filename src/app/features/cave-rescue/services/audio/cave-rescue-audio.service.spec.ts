import { TestBed } from '@angular/core/testing';
import { CaveRescueAudioService } from './cave-rescue-audio.service';

describe('CaveRescueAudioService', () => {
  let service: CaveRescueAudioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CaveRescueAudioService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should define all Cave Rescue synth actions and toggle mute', () => {
    const actions = service.audioDefinitions().actions.map((item) => item.action);
    expect(actions).toEqual([
      'laser',
      'plantTnt',
      'explode',
      'enemyHit',
      'hurt',
      'rescue',
      'stageClear',
      'victory',
      'gameOver',
      'lightOut',
    ]);
    expect(service.isMuted()).toBe(false);
    service.toggleMute();
    expect(service.isMuted()).toBe(true);
  });
});
