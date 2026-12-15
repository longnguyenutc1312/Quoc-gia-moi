export type RecognitionLevel = 'unrecognized' | 'adHoc' | 'deFacto' | 'deJure';
export type ForeignDoctrineId = 'bamboo' | 'bebasAktif' | 'multiAlignment' | 'armedNeutrality' | 'poisonShrimp' | 'transactional' | 'mediation' | 'normativePower' | 'pandaWolf' | 'bigStick';

export interface NationRelation {
  id: string;
  relation: number;
  tension: number;
  recognition: RecognitionLevel;
  tradeOpen: boolean;
  embassy: boolean;
  partnershipTier?: 'normal' | 'comprehensive' | 'strategic' | 'csp';
  stateVisitUsed?: boolean;
}

export type SummitRole = 'outbound' | 'host';
export type VisitLevel = 'working' | 'official' | 'state' | 'multilateral';
export type TreatyId = 'regionalFortressFta' | 'greenEconomicPartnership' | 'stealthFighterDeal' | 'rotationalBasePact' | 'cleanNetworkAiDeal' | 'tiedInfraCredit' | 'bilateralCurrencySwap' | 'nuclearLifecycleTreaty';
export type TreatyStrategy = 'accept' | 'sideLetter' | 'tyingHands';
export type TreatyStep = 'visit' | 'negotiation' | 'rivalReaction' | 'ratification';
export interface ActiveTreaty {
  id: string; templateId: TreatyId; partnerNationId: string; strategy: TreatyStrategy;
  hasSideLetter: boolean; provisional: boolean; reviewTurnsLeft: number;
  benefitScale: number; bindingTerms: string[]; turnsActive: number; maintenanceCost?: number; suspended?: boolean;
}
export type RivalReactionType = 'counterPackage' | 'warningSanction' | 'twoLevelEcho';

export interface PendingSummit {
  nationId: string; role: SummitRole; level: VisitLevel; step: TreatyStep;
  treatyId?: TreatyId; strategy?: TreatyStrategy; ratificationSupport?: number;
  rivalResponse?: string; expectedSupport?: number;
  rivalNationId?: string;
  rivalReactionType?: RivalReactionType;
  rivalRelationDelta?: number;
  rivalSupportDelta?: number;
}

export interface OrgMembership {
  id: string;
  status: 'none' | 'applied' | 'member' | 'suspended' | 'vetoed';
}

export interface Sanction {
  id: string;
  from: string;
  type: 'targeted' | 'economic' | 'technology' | 'swiftCutoff';
  turnsLeft: number | null;
}

export interface DiplomacyState {
  nations: Record<string, NationRelation>;
  organizations: Record<string, OrgMembership>;
  sanctions: Sanction[];
  alliance: string | null;
  patron: string | null;
  hedging: boolean;
  recognitionLevel: RecognitionLevel;
  /** Optional in legacy saves; cultural diplomacy program currently active. */
  softPowerProgram?: 'hallyu' | 'coolJapan' | null;
  /** EU-style Anti-Coercion Instrument response. */
  antiCoercionInstrument?: boolean;
  /** Foreign-policy doctrine; optional so legacy saves remain readable. */
  doctrine?: ForeignDoctrineId;
  doctrinePhase?: 'panda' | 'wolf';
  doctrineCooldown?: number;
  doctrineTransitionLag?: number;
  firstVisitNationId?: string | null;
  activeTreaties?: ActiveTreaty[];
  pendingSummit?: PendingSummit | null;
}
