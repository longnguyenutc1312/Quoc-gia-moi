export type StatKey = 'population' | 'territory' | 'ruleOfLaw' | 'diplomacy' | 'treasury';

export type CreditRating = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D';

export interface CoreStats {
  population: number;
  territory: number;
  ruleOfLaw: number;
  diplomacy: number;
}

export interface Macro {
  stability: number;
  approval: number;
  gdp: number;
  gdpGrowth: number;
  gdpIndex: number;
  inflation: number;
  corruption: number;
  publicDebt: number;
  creditRating: CreditRating;
  investmentSafety: number;
  polarization: number;
  nationalSpirit: number;
  // Phase 6: Vĩ mô mở rộng (optional để tương thích ngược save Phase 1–5)
  gdpPpp?: number;
  unemployment?: number;
  gini?: number;
  stagflation?: boolean;
}

export interface Hidden {
  undergroundPressure: number;
  trueUnrest: number;
  scandalHeat: number;
  chillingEffectTurns: number;
}

export type PopGroupId = 'citizens' | 'foreigners' | 'stateless';

export interface PopGroup {
  size: number;
  satisfaction: number;
}

export interface Territory {
  land: number;
  waters: number;
  airspace: number;
}

export interface RegionState {
  id: string;
  name: string;
  shortName?: string;
  description?: string;
  hasIdentity: boolean;
  control: number;
  discontent: number;
  autonomy: 'none' | 'devolved' | 'autonomous';
  taxShare: number;
  population: number;
  insurgency: number;
}
