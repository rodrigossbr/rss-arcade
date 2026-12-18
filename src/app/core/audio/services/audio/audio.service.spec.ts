import { Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AudioDefinitions } from '../../models/audio-definitions.model';
import { AudioService } from './audio.service';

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
  public createBuffer = vi.fn((_channels: number, length: number) => ({
    getChannelData: () => new Float32Array(length),
  }));
}

@Injectable()
class TestAudioService extends AudioService<'beep' | 'synth'> {
  public override audioDefinitions(): AudioDefinitions<'beep' | 'synth'> {
    return {
      actions: [
        { action: 'beep', volume: 0.5, path: 'assets/sounds/snake-eat.ogg' },
        {
          action: 'synth',
          synth: {
            tones: [
              { type: 'square', frequency: 440, endFrequency: 220, duration: 0.1, volume: 0.2 },
            ],
            noise: {
              duration: 0.1,
              volume: 0.2,
              filterFrequency: 1000,
              endFilterFrequency: 200,
            },
          },
        },
      ],
    };
  }
}

describe('AudioService', () => {
  let service: TestAudioService;
  let mockContext: MockAudioContext;
  let audioContextConstructor: ReturnType<typeof vi.fn>;
  let originalAudioContext: typeof window.AudioContext;

  beforeEach(() => {
    localStorage.clear();
    originalAudioContext = window.AudioContext;
    mockContext = new MockAudioContext();
    audioContextConstructor = vi.fn(() => mockContext);
    (window as unknown as { AudioContext: unknown }).AudioContext = function () {
      return (audioContextConstructor as unknown as () => MockAudioContext)();
    };

    TestBed.configureTestingModule({
      providers: [TestAudioService],
    });
    service = TestBed.inject(TestAudioService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    (window as unknown as { AudioContext: unknown }).AudioContext = originalAudioContext;
    localStorage.clear();
  });

  it('should be created and start unmuted', () => {
    expect(service).toBeTruthy();
    expect(service.isMuted()).toBe(false);
  });

  it('should toggle mute state via AudioSettingsStore', () => {
    service.toggleMute();
    expect(service.isMuted()).toBe(true);

    service.toggleMute();
    expect(service.isMuted()).toBe(false);
  });

  it('should safely play and stop without throwing in jsdom', () => {
    expect(() => service.play('beep')).not.toThrow();
    expect(() => service.stop()).not.toThrow();

    service.toggleMute();
    expect(() => service.play('beep')).not.toThrow();
  });

  it('should synthesize configured tones and noise', () => {
    service.play('synth');

    expect(mockContext.createOscillator).toHaveBeenCalledOnce();
    expect(mockContext.createBufferSource).toHaveBeenCalledOnce();
  });

  it('should not create or play synthesized audio while muted', () => {
    service.toggleMute();

    service.play('synth');

    expect(audioContextConstructor).not.toHaveBeenCalled();
  });

  it('should safely skip synthesized audio when AudioContext is unavailable', () => {
    (window as unknown as { AudioContext: unknown }).AudioContext = undefined;

    expect(() => service.play('synth')).not.toThrow();
    expect(audioContextConstructor).not.toHaveBeenCalled();
  });

  it('should close the AudioContext when destroyed', () => {
    service.play('synth');

    service.ngOnDestroy();

    expect(mockContext.close).toHaveBeenCalledOnce();
  });
});
