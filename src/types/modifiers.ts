export type ModifierKey =
  | 'lawPassSpeed'
  | 'regionalUnrestMult'
  | 'secessionRiskMult'
  | 'taxCollectionEff'
  | 'amendmentDifficulty'
  | 'fdiMult'
  | 'courtStrikeMult'
  | 'corruptionDrift'
  | 'pcIncomeMult'
  | 'coupRiskMult'
  | 'gridlockChance'
  | 'polarizationDrift'
  | 'stabilityDrift'
  | 'crisisReactionDelay'
  | 'adminCostMult'
  | 'approvalVolatility';

export type Capability =
  | 'executiveOrder'
  | 'veto'
  | 'snapElection'
  | 'noConfidenceVote'
  | 'impeachment'
  | 'lawfare'
  | 'courtPacking'
  | 'stateOfEmergency'
  | 'printMoney'
  | 'gerrymandering'
  | 'succession'
  | 'cohabitation'
  | 'internalCouncil'
  | 'clericalCouncil'
  | 'termLimits';

export interface Modifier {
  key: ModifierKey;
  value: number;
  op: 'add' | 'mul';
  source: string;
}

export interface DerivedModifiers {
  values: Record<ModifierKey, number>;
  capabilities: Set<Capability>;
}
