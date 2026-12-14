export type RecognitionLevel = 'unrecognized' | 'adHoc' | 'deFacto' | 'deJure';
export type ForeignDoctrineId = 'bamboo' | 'bebasAktif' | 'multiAlignment' | 'armedNeutrality' | 'poisonShrimp' | 'transactional' | 'mediation' | 'normativePower' | 'pandaWolf' | 'bigStick';

export interface NationRelation {
  id: string;
  relation: number;
  tension: number;
  recognition: RecognitionLevel;
  tradeOpen: boolean;
  embassy: boolean;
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
}
