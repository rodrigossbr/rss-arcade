import { TestBed } from '@angular/core/testing';
import { CyberMazeAudioService } from './cyber-maze-audio.service';

describe('CyberMazeAudioService', () => {
  it('should define all Cyber Maze sound actions and toggle mute', () => {
    localStorage.clear();
    const service = TestBed.inject(CyberMazeAudioService);
    const actions = service.audioDefinitions().actions.map((item) => item.action);
    expect(actions).toEqual([
      'chompA',
      'chompB',
      'powerPellet',
      'eatGhost',
      'fruit',
      'loseLife',
      'stageClear',
      'victory',
      'gameOver',
    ]);

    const initialMute = service.isMuted();
    service.toggleMute();
    expect(service.isMuted()).toBe(!initialMute);
    localStorage.clear();
  });
});
