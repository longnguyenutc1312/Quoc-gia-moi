import type { GameOverReason } from './game';
import type { LegacyRecord } from './legacy';
import type { RegimeTransitionRecord } from './regimeTransition';

export type WorldOrderId = 'rulesBased' | 'coldWar' | 'anarchy';

export type AsymmetricScenarioId =
  | 'debtCrisis'
  | 'rentierState'
  | 'bufferState'
  | 'sinkingArchipelago';

export interface GlobalOrderState {
  enabled: boolean;
  worldOrder: WorldOrderId;
  globalTension: number; // 0-100
  nextShiftInTurns: number;
}

export type DynastyTransitionMode = 'peaceful' | 'regimeShift';

export interface DynastyState {
  generation: number;
  totalYearsElapsed: number;
  previousLeaders: LegacyRecord[];
  inheritedBuffs: string[]; // vd: 'siliconShield', 'debtBurden', 'agingBomb', 'regimeShock'
  regimeTransitions?: RegimeTransitionRecord[];
}

export type ExileRestorationPath =
  | 'velvetRevolution'
  | 'counterCoup'
  | 'internationalMediation';

export interface ExileAllocations {
  diplomacy: number;
  media: number;
  sabotage: number;
  rebel: number;
}

export interface ExileTurnReport {
  income: number;
  spent: number;
  deltaLegit: number;
  deltaNet: number;
  deltaInstab: number;
}

export interface ExileState {
  active: boolean;
  triggerReason: GameOverReason;
  exileFund: number; // tỷ
  legitimacy: number; // 0-100 (<= 0 -> Game Over)
  network: number; // 0-100
  enemyInstability: number; // 0-100
  allocations: ExileAllocations;
  turnsInExile: number;
  lastTurnReport?: ExileTurnReport;
}
