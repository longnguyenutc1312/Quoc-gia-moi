export type AdvisorTier = 1 | 2 | 3;

export type AdvisorDomain = 'general' | 'economy' | 'security' | 'diplomacy' | 'all';

export interface AdvisorSideEffect {
  description: string;
  stateCapturePerTurn?: number;
  cabinetLoyaltyPerTurn?: number;
  ruleOfLawPerTurn?: number;
  unionApprovalPerTurn?: number;
  oligarchPowerPerTurn?: number;
  hardlinerApprovalPerTurn?: number;
  lobbyPcSurcharge?: number;
  fdiBonus?: number;
  shadowInfluencePerTurn?: number;
}

export interface AdvisorProfile {
  id: string;
  name: string;
  title: string;
  tier: AdvisorTier;
  domain: AdvisorDomain;
  bio: string;
  hirePcCost: number;
  upkeepPerQuarter: number;
  revealHiddenStats: boolean;
  maxInsights: number;
  sideEffects: AdvisorSideEffect;
  dismissalRisk: number;
}

export interface AdvisorInsight {
  id: string;
  severity: 'critical' | 'warning' | 'opportunity';
  domain: AdvisorDomain;
  title: string;
  detail: string;
  suggestedAction: string;
  isHiddenIntel?: boolean;
}

export interface AdvisorState {
  activeAdvisorId: string | null;
  hiredTurn: number | null;
  tenureTurns: number;
  shadowInfluence: number;
}
