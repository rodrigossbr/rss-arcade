import { TestBed } from '@angular/core/testing';
import { JunglePitAudioService } from './jungle-pit-audio.service';

describe('JunglePitAudioService', () => {
  let service: JunglePitAudioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(JunglePitAudioService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should define all 8 Jungle Pit synthesized sound actions and toggle mute', () => {
    const defs = service.audioDefinitions();
    expect(defs.actions).toHaveLength(8);
    expect(defs.actions.map((a) => a.action)).toEqual([
      'jump',
      'vine',
      'relic',
      'logBonus',
      'hit',
      'stageClear',
      'gameOver',
      'victory',
    ]);

    service.play('jump');
    service.play('vine');
    service.toggleMute();
    expect(service.isMuted()).toBe(true);
    service.play('relic');
    service.toggleMute();
    expect(service.isMuted()).toBe(false);
  });
});
