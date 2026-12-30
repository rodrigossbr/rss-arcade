import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { RiverRaidAudioService } from './river-raid-audio.service';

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

class MockBiquadFilterNode extends MockAudioNode {
  public type = 'lowpass';
  public frequency = new MockAudioParam();
}

class MockBufferSourceNode extends MockAudioNode {
  public buffer: unknown = null;
  public start = vi.fn();
  public stop = vi.fn();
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
  public createBiquadFilter = vi.fn(() => new MockBiquadFilterNode());
  public createBufferSource = vi.fn(() => new MockBufferSourceNode());
  public createBuffer = vi.fn((_ch: number, length: number) => ({
    getChannelData: () => new Float32Array(length),
  }));
}

describe('RiverRaidAudioService', () => {
  let service: RiverRaidAudioService;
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
    service = TestBed.inject(RiverRaidAudioService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    (window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext;
    localStorage.clear();
  });

  it('should synthesize all retro River Raid sound effects when unmuted', () => {
    service.play('shoot');
    service.play('explode');
    service.play('refuel');
    service.play('lowFuel', { now: 1000 });
    service.play('crash');

    expect(mockCtx.createOscillator).toHaveBeenCalled();
    expect(mockCtx.createBufferSource).toHaveBeenCalledTimes(2);
  });

  it('should throttle lowFuel beeps and respect global mute state', () => {
    service.play('lowFuel', { now: 1000 });
    service.play('lowFuel', { now: 1200 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(1);

    service.play('lowFuel', { now: 2000 });
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);

    service.toggleMute();
    expect(service.isMuted()).toBe(true);
    service.play('shoot');
    expect(mockCtx.createOscillator).toHaveBeenCalledTimes(2);
  });

  it('should resume suspended AudioContext and close on destroy', () => {
    mockCtx.state = 'suspended';
    service.play('shoot');
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);

    service.ngOnDestroy();
    expect(mockCtx.close).toHaveBeenCalledTimes(1);
  });
});
