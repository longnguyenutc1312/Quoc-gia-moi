import type { MinistryId } from './economy';

export type FactionId =
  | 'military'
  | 'bureaucracy'
  | 'oligarchs'
  | 'labor'
  | 'middleClass'
  | 'international';

export interface FactionState {
  approval: number;
  power: number;
  punishmentCooldown: number;
}

export interface Party {
  id: string;
  name: string;
  color: string;
  ideology:
    | 'left'
    | 'centerLeft'
    | 'center'
    | 'centerRight'
    | 'right'
    | 'nationalist'
    | 'regional'
    | 'proMother';
  seats: number;
  voteShare: number;
  inGovernment: boolean;
  isPlayer: boolean;
  loyalty: number;
}

export interface ParliamentState {
  totalSeats: number;
  parties: Party[];
  coalition: string[];
  majorityThreshold: number;
  lastElectionTurn: number | null;
  upperHouse: { seats: number; supportiveSeats: number } | null;
  cohabitation: boolean;
}

export type BillStage =
  | 'drafting'
  | 'preReview'
  | 'parliament'
  | 'court'
  | 'implementing'
  | 'enacted'
  | 'struckDown'
  | 'failed'
  | 'withdrawn';

export interface Bill {
  id: string;
  policyId: string;
  stage: BillStage;
  projectedSupport: number;
  required: number;
  pcSpent: number;
  strength: number;
  concessions: number;
  sensitive: boolean;
  viaExecutiveOrder: boolean;
  amendedCount: number;
  introducedTurn: number;
}

export interface BudgetPromise {
  id: string;
  target: MinistryId | string;
  amount: number;
  dueTurn: number;
  partyId: string;
  kept: boolean | null;
}

export interface Legislature {
  parliament: ParliamentState;
  bills: Bill[];
  promises: BudgetPromise[];
  billsThisTurn: number;
  termLimit: number | null;
  termLimitRemoved: boolean;
}

export interface CourtRuling {
  billId: string;
  turn: number;
  verdict: 'constitutional' | 'unconstitutional';
  response: 'accept' | 'amend' | 'pressure' | null;
}

export interface Judiciary {
  courtIndependence: number;
  judgesLoyal: number;
  judgesTotal: number;
  rulings: CourtRuling[];
  emergencyActive: boolean;
  emergencyTurns: number;
}

export interface Bureaucracy {
  efficiency: number;
  size: number;
  recruitment: 'meritocracy' | 'patronage';
  redTape: number;
  payrollShare: number;
  eGov: boolean;
  /** Share of public administration captured by private/political interests (0–100). */
  stateCapture?: number;
  antiCorruptionModel?: 'none' | 'topDown' | 'independentAca' | 'capturedAca';
  competitiveCivilPay?: boolean;
}

export type MediaModelId = 'free' | 'stateCensorship' | 'oligarchic' | 'socialMediaWar';
export type SpinId = 'transparent' | 'framing' | 'distraction' | 'scapegoat' | 'botNetwork';

export interface Headline {
  id: string;
  outlet: string;
  text: string;
  tone: 'praise' | 'neutral' | 'critical';
  turn: number;
}

export interface MediaState {
  model: MediaModelId;
  trust: number;
  censorship: number;
  lastSpin: SpinId | null;
  headlines: Headline[];
}
