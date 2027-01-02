import { TestBed } from '@angular/core/testing';
import { ArcadeMusicTracksData } from '../data/arcade-music-tracks.data';
import { ArcadeMusicService } from './arcade-music.service';

describe('ArcadeMusicService', () => {
  let service: ArcadeMusicService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArcadeMusicService);
  });

  afterEach(() => {
    service.stop();
    localStorage.clear();
  });

  it('should provide distinct tracks for every stage of each multi-stage game plus Snake and Checkers', () => {
    for (const gameId of [
      'river-strike',
      'jungle-pit',
      'cave-rescue',
      'turbo-horizon',
      'cyber-maze',
    ] as const) {
      const signatures = new Set<string>();
      for (let stage = 1; stage <= 10; stage++) {
        const track = ArcadeMusicTracksData.getTrack(gameId, stage);
        expect(track.leadNotes).toHaveLength(16);
        expect(track.bassNotes).toHaveLength(16);
        signatures.add(`${track.tempoBpm}:${track.leadNotes.join(',')}`);
      }
      expect(signatures.size).toBe(10);
    }

    expect(ArcadeMusicTracksData.getTrack('snake').leadNotes).toHaveLength(16);
    expect(ArcadeMusicTracksData.getTrack('checkers').leadNotes).toHaveLength(16);
  });

  it('should track current game/stage and persist enabled toggle', () => {
    expect(service.enabled()).toBe(true);
    service.play('turbo-horizon', 4);
    expect(service.currentGame()).toBe('turbo-horizon');
    expect(service.currentStage()).toBe(4);

    service.toggleEnabled();
    expect(service.enabled()).toBe(false);
    expect(service.currentGame()).toBe('turbo-horizon');

    service.toggleEnabled();
    expect(service.enabled()).toBe(true);

    service.stop();
    expect(service.currentGame()).toBeNull();
  });
});
