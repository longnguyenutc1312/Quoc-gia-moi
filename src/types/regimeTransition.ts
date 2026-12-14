import type { RegimeId } from './setup';

export type RegimeTransitionDirection = 'backsliding' | 'democratization';
export type VetoStrategy = 'personnel' | 'bypass' | 'compromise';

export interface RegimeTransitionRecord {
  direction: RegimeTransitionDirection;
  fromRegime: RegimeId;
  toRegime: RegimeId;
  turn: number;
  outcome: 'completed' | 'failed';
}

export interface RegimeTransitionState {
  active: boolean;
  direction: RegimeTransitionDirection | null;
  step: 1 | 2 | 3 | 4;
  risk: number;
  vetoStrategy: VetoStrategy | null;
  stepsCompleted: number[];
  history: RegimeTransitionRecord[];
  reactionTurns: number;
}
