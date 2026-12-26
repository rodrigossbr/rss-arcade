import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CheckersAudioService } from './checkers-audio.service';

class MockAudioParam {
  public setValueAtTime = vi.fn();
  public exponentialRampToValueAtTime = vi.fn();
}

class MockAudioNode {
  public connect = vi.fn();
}

class MockOscillatorNode extends MockAudioNode {
  public type = 'sine';
  public frequency = new MockAudioParam();
  public start = vi.fn();
  public stop = vi.fn();
}

class MockGainNode extends MockAudioNode {
  public gain = new MockAudioParam();
}

class MockAudioContext {
  public currentTime = 0;
  public sampleRate = 44100;
  public state: AudioContextState = 'running';
  public destination = new MockAudioNode();
  public resume = vi.fn().mockResolvedValue(undefined);
  public close = vi.fn().mockResolvedValue(undefined);
  public createOscillator = vi.fn(() => new MockOscillatorNode());
  public createGain = vi.fn(() => new MockGainNode());
}

describe('CheckersAudioService', () => {
  let service: CheckersAudioService;
  let mockCtx: MockAudioContext;
  let originalAudioContext: typeof window.AudioContext;

  beforeEach(() => {
    localStorage.clear();
    originalAudioContext = window.AudioContext;
    mockCtx = new MockAudioContext();
    (window as unknown as { AudioContext: unknown }).AudioContext = function () {
      return mockCtx;
    };

    TestBed.configureTestingModule({});
    service = TestBed.inject(CheckersAudioService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    (window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext;
    localStorage.clear();
  });

  it('should synthesize all Checkers sound actions when unmuted', () => {
    service.play('select');
    service.play('move');
    service.play('capture');
    service.play('king');
    service.play('win');
    service.play('lose');
    service.play('draw');

    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(18);
  });

  it('should respect global mute state', () => {
    service.toggleMute();
    expect(service.isMuted()).toBe(true);

    service.play('move');
    expect(mockCtx.createOscillator).not.toHaveBeenCalled();
  });
});
