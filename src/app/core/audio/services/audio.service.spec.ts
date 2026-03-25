import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AudioDefinitions } from '../models/audio-definitions.model';
import { AudioService } from './audio.service';

@Injectable()
class TestAudioService extends AudioService<'beep'> {
  public override audioDefinitions(): AudioDefinitions<'beep'> {
    return {
      actions: [{ action: 'beep', volume: 0.5, path: 'assets/sounds/snake-eat.ogg' }],
    };
  }
}

describe('AudioService', () => {
  let service: TestAudioService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    service = TestBed.inject(TestAudioService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    localStorage.clear();
  });

  it('should be created and start unmuted', () => {
    expect(service).toBeTruthy();
    expect(service.isMuted).toBe(false);
  });

  it('should toggle mute state via AudioSettingsStore', () => {
    service.toggleMute();
    expect(service.isMuted).toBe(true);

    service.toggleMute();
    expect(service.isMuted).toBe(false);
  });

  it('should safely play and stop without throwing in jsdom', () => {
    expect(() => service.play('beep')).not.toThrow();
    expect(() => service.stop()).not.toThrow();

    service.toggleMute();
    expect(() => service.play('beep')).not.toThrow();
  });
});
