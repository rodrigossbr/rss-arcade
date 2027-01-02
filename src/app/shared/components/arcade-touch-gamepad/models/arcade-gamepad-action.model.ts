export type ArcadeGamepadAction = 'up' | 'down' | 'left' | 'right' | 'action' | 'secondary';

export type ArcadeGamepadMode = 'dpad' | 'horizontal-action' | 'dpad-action';

export interface ArcadeGamepadEvent {
  readonly action: ArcadeGamepadAction;
  readonly pressed: boolean;
}
