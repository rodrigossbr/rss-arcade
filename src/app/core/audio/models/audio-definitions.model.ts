import { AudioAction } from './audio-action.model';

export interface AudioDefinitions<T extends string> {
  actions: AudioAction<T>[];
}
