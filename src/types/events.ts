import type { RecognitionLevel, Sanction } from './diplomacy';
import type { InfraStage, MinistryId, PppModelId } from './economy';
import type { GameOverReason } from './game';
import type { Capability } from './modifiers';
import type { FactionId, MediaModelId } from './politics';
import type { NationSetup } from './setup';
import type { CoreStats, PopGroupId, RegionState, Territory } from './stats';
import type { WorldOrderId } from './world';

export type StatPath =
  | `core.${keyof CoreStats}`
  | `macro.${
      | 'stability'
      | 'approval'
      | 'gdpGrowth'
      | 'inflation'
      | 'corruption'
      | 'investmentSafety'
      | 'polarization'
      | 'nationalSpirit'
      | 'gini'
      | 'unemployment'}`
  | `industrial.${'fdiStock' | 'unicorns' | 'coreTech'}`
  | `demographics.${'retireAge' | 'tfr' | 'eduQuality' | 'elderlyShare'}`
  | `resourcesClimate.${'resStock' | 'greenRatio' | 'climateRisk' | 'energySupply'}`
  | 'resources.politicalCapital'
  | 'resources.intelAccuracy'
  | `hidden.${'undergroundPressure' | 'scandalHeat'}`
  | `territory.${keyof Territory}`
  | 'judiciary.courtIndependence'
  | 'bureaucracy.efficiency'
  | 'media.trust'
  | `security.military.${'loyalty' | 'combatPower'}`
  | 'exile.exileFund'
  | 'exile.legitimacy'
  | 'exile.network'
  | 'exile.enemyInstability'
  | 'globalOrder.globalTension';

export type FlagValue = boolean | number | string;

export type Condition =
  | { kind: 'stat'; path: StatPath; op: '<' | '<=' | '>' | '>='; value: number }
  | { kind: 'setup'; field: keyof NationSetup; in: string[] }
  | { kind: 'flag'; flag: string; equals: FlagValue }
  | { kind: 'policy'; policyId: string; enacted: boolean }
  | { kind: 'faction'; id: FactionId; field: 'approval' | 'power'; op: '<' | '>'; value: number }
  | { kind: 'recognition'; atLeast: RecognitionLevel }
  | { kind: 'minYear'; value: number }
  | { kind: 'budget'; ministry: MinistryId; op: '<' | '>'; value: number }
  | { kind: 'capability'; cap: Capability }
  | { kind: 'mediaModel'; in: MediaModelId[] }
  | { kind: 'region'; anyIdentityDiscontentAbove: number }
  | { kind: 'worldOrder'; in: WorldOrderId[] }
  | { kind: 'doctrine'; in: string[] }
  | { kind: 'infra'; model?: PppModelId; stage?: InfraStage };

export type Effect =
  | { kind: 'stat'; path: StatPath; delta: number }
  /** Loss/effect caused by a cyber operation; cyber defense attenuates its magnitude. */
  | { kind: 'cyberImpact'; path: StatPath; delta: number }
  | { kind: 'treasury'; pctAnnualRevenue: number }
  | { kind: 'gdpGrowth'; delta: number }
  | { kind: 'debt'; pctGdp: number }
  | { kind: 'faction'; id: FactionId; approval?: number; power?: number }
  | { kind: 'popGroup'; id: PopGroupId; satisfaction?: number; sizePct?: number }
  | {
      kind: 'region';
      target: string | 'event';
      control?: number;
      discontent?: number;
      autonomy?: RegionState['autonomy'];
    }
  | {
      kind: 'relation';
      nation: string | 'event' | 'allDemocracies';
      delta: number;
      recognition?: RecognitionLevel;
    }
  | { kind: 'flag'; flag: string; value: FlagValue; turns?: number }
  | { kind: 'timed'; turns: number; effects: Effect[] }
  | { kind: 'sanction'; from: string; type: Sanction['type']; turns: number | null }
  | { kind: 'startCrisis'; crisisId: string }
  | { kind: 'queueEvent'; eventId: string; delay: number }
  | { kind: 'startRegimeTransition'; direction: 'backsliding' | 'democratization' }
  | { kind: 'gameOver'; reason: GameOverReason }
  | { kind: 'setWorldOrder'; worldOrder: WorldOrderId; tensionDelta?: number }
  | { kind: 'transitionRisk'; delta: number };

export interface TimedEffect {
  id: string;
  source: string;
  effects: Effect[];
  turnsLeft: number;
}

export interface EventOption {
  id: string;
  label: string;
  tag: 'lawful' | 'hardline' | 'pragmatic' | 'concession';
  description: string;
  requires?: Condition[];
  cost?: { politicalCapital?: number; pctAnnualRevenue?: number };
  effects: Effect[];
  setupModifiers?: { when: Condition[]; effects: Effect[]; note: string }[];
  chance?: { p: number; scaledBy?: StatPath; success: Effect[]; failure: Effect[] };
  stamp: 'ĐÃ PHÊ DUYỆT' | 'PHỦ QUYẾT' | 'VI HIẾN' | 'TỐI MẬT' | 'KHẨN';
}

export interface EventCard {
  id: string;
  deck: 'conflictMemo' | 'dilemma' | 'crisis' | 'diplomacy' | 'newborn' | 'exile' | 'multipolar' | 'constitutional' | 'aiDigitalEra' | 'doctrine' | 'summitDiplomacy';
  title: string;
  dossierPrefix: string;
  body: string;
  conditions: Condition[];
  weight: number;
  cooldown: number;
  once: boolean;
  systemNotes?: { when: Condition[]; text: string }[];
  options: EventOption[];
}

export interface PendingEvent {
  eventId: string;
  drawnTurn: number;
  targetRegionId?: string;
  targetNationId?: string;
  stage?: number;
}

export interface ResolvedEvent {
  eventId: string;
  optionId: string;
  turn: number;
}

export interface ActiveCrisis {
  crisisId: string;
  startedTurn: number;
  stage: number;
  turnsActive: number;
}

export interface EventsState {
  hand: PendingEvent[];
  resolvedLog: ResolvedEvent[];
  cooldowns: Record<string, number>;
  flags: Record<string, FlagValue>;
  timedEffects: TimedEffect[];
  activeCrises: ActiveCrisis[];
  scheduledEvents?: { eventId: string; triggerTurn: number }[];
}

export interface CodexEntry {
  id: string;
  term: string;
  short: string;
  inGame?: string;
  source: string;
  category: 'quocTe' | 'hienPhap' | 'chinhTri' | 'kinhTe' | 'hanhChinh';
}
