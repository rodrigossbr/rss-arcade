import { TestBed } from '@angular/core/testing';
import { AudioSettingsStore } from './audio-settings.store';

describe('AudioSettingsStore', () => {
  let store: AudioSettingsStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(AudioSettingsStore);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize unmuted and persist mute state', () => {
    expect(store.state().isMuted).toBe(false);

    store.updatePartialState({ isMuted: true });
    expect(store.state().isMuted).toBe(true);
    expect(store.getState().isMuted).toBe(true);
  });
});
