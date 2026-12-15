import type { CabinetState } from './cabinet';
import type { RegimeTransitionState } from './regimeTransition';
import type { AdvisorState } from './advisor';
import type { DiplomacyState } from './diplomacy';
import type {
  DemographicsState,
  Economy,
  IndustrialState,
  MacroPolicyLevers,
  Policies,
  ResourcesClimateState,
} from './economy';
import type { EventsState } from './events';
import type { LegacyRecord } from './legacy';
import type { NewbornState } from './newborn';
import type { Bureaucracy, FactionId, FactionState, Judiciary, Legislature, MediaState } from './politics';
import type { SecurityState } from './security';
import type { NationSetup, VictoryGoalId } from './setup';
import type { CoreStats, Hidden, Macro, PopGroup, PopGroupId, RegionState, Territory } from './stats';

import type {
  AsymmetricScenarioId,
  DynastyState,
  ExileState,
  GlobalOrderState,
} from './world';

export type Quarter = 1 | 2 | 3 | 4;
export type TurnPhase = 'briefing' | 'cabinet' | 'legislature' | 'world' | 'resolution';
export type GameStatus = 'title' | 'setup' | 'playing' | 'exile' | 'gameOver' | 'victory';

export type GameOverReason =
  | 'electionLost'
  | 'noConfidence'
  | 'coalitionCollapse'
  | 'impeachment'
  | 'coup'
  | 'palaceCoup'
  | 'partyPurge'
  | 'revolution'
  | 'default'
  | 'reannexation'
  | 'secessionCollapse'
  | 'exileForgotten'
  | 'exileBankrupt';

export interface Calendar {
  turn: number;
  year: number;
  quarter: Quarter;
  phase: TurnPhase;
  termNumber: number;
  turnsUntilElection: number | null;
  maxTurns: number;
  endlessMode: boolean;
  termCompletedAtTurn: number | null;
}

export interface Resources {
  politicalCapital: number;
  treasury: number;
  intelAccuracy: number;
}

export interface TurnSnapshot {
  turn: number;
  core: CoreStats;
  stability: number;
  approval: number;
  gdpGrowth: number;
  inflation: number;
  treasury: number;
  corruption: number;
  // Phase 6 snapshots (optional)
  gdp?: number;
  gdpPpp?: number;
  unemployment?: number;
  gini?: number;
  fdiStock?: number;
  coreTech?: number;
  unicorns?: number;
  young?: number;
  working?: number;
  elderly?: number;
  greenRatio?: number;
  climateRisk?: number;
  energySupply?: number;
  energyDemand?: number;
  resStock?: number;
}

export interface LogEntry {
  turn: number;
  category:
    | 'policy'
    | 'event'
    | 'election'
    | 'court'
    | 'economy'
    | 'security'
    | 'diplomacy'
    | 'media'
    | 'cabinet'
    | 'world'
    | 'exile';
  text: string;
}

export interface Outcome {
  kind: 'gameOver' | 'victory';
  reason: GameOverReason | VictoryGoalId;
  turn: number;
  summary: string;
}

export interface GameState {
  version: number;
  status: GameStatus;
  setup: NationSetup;
  startingTrait?: string;
  advisor?: AdvisorState | null;
  calendar: Calendar;
  rngState: number;
  resources: Resources;
  core: CoreStats;
  macro: Macro;
  hidden: Hidden;
  population: Record<PopGroupId, PopGroup>;
  territory: Territory;
  regions: Record<string, RegionState>;
  economy: Economy;
  macroLevers?: MacroPolicyLevers;
  industrial?: IndustrialState;
  demographics?: DemographicsState;
  resourcesClimate?: ResourcesClimateState;
  policies: Policies;
  legislature: Legislature;
  judiciary: Judiciary;
  bureaucracy: Bureaucracy;
  factions: Record<FactionId, FactionState>;
  media: MediaState;
  security: SecurityState;
  diplomacy: DiplomacyState;
  newborn: NewbornState | null;
  events: EventsState;
  cabinet?: CabinetState;
  legacy?: LegacyRecord;
  globalOrder?: GlobalOrderState;
  dynasty?: DynastyState;
  exile?: ExileState | null;
  asymmetricScenario?: AsymmetricScenarioId | null;
  regimeTransition?: RegimeTransitionState;
  history: TurnSnapshot[];
  log: LogEntry[];
  outcome: Outcome | null;
}
