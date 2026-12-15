import type { Condition, Effect } from './events';
import type { FactionId } from './politics';

export type MinistryId = 'finance' | 'interior' | 'defense' | 'justice' | 'foreign';

export interface TaxRates {
  corporate: number;
  income: number;
  vat: number;
  property: number;
}

export interface FiscalReport {
  turn: number;
  revenue: Record<keyof TaxRates, number>;
  lafferLoss: number;
  corruptionLeak: number;
  spending: Record<MinistryId | 'payroll' | 'interest', number> & {
    programs?: number;
    pension?: number;
  };
  resourceRevenue?: number;
  cbamPenalty?: number;
  balance: number;
  borrowed: number;
  printed: number;
}

// ===== Phase 6: Kinh tế Vĩ mô, Công nghiệp, Nhân khẩu học & Tài nguyên/Khí hậu =====
export interface MacroPolicyLevers {
  interestRate: number; // R: lãi suất cơ bản NHTW (0.01–0.25)
  exchangeRate: number; // E: tỷ giá hối đoái so với USD (1.0 chuẩn; <1.0 phá giá)
  programSpending: {
    rd: number; // % GDP/năm: R&D & đổi mới sáng tạo
    green: number; // % GDP/năm: chuyển dịch năng lượng xanh
    natalBonus: number; // % GDP/năm: trợ cấp khuyến sinh
    eduShare: number; // tỷ trọng trong Bộ Nội vụ & An sinh (0.10–0.50)
    healthShare: number; // tỷ trọng trong Bộ Nội vụ & An sinh (0.10–0.50)
  };
}

export type UnicornSector =
  | 'semiconductor'
  | 'aiCloud'
  | 'biotech'
  | 'fintech'
  | 'cleanEnergy';

export type UnicornTier = 'startup' | 'unicorn' | 'decacorn';
export type AiRegulation = 'laissezFaire' | 'balanced' | 'strictEu';
export type AiLaborPolicy = 'none' | 'reskilling' | 'robotTax' | 'ubi';
export type DigitalCurrency = 'none' | 'cappedCbdc' | 'surveillanceCbdc' | 'cryptoFriendly';

export interface UnicornCompany {
  id: string;
  name: string;
  sector: UnicornSector;
  valuation: number; // tỷ USD
  tier: UnicornTier;
  satisfaction: number; // 0-100 hài lòng với chính phủ
  rdBoostTurns?: number;
  antitrustSplit?: boolean;
}

export interface IndustrialState {
  fdiStock: number; // tỷ
  unicorns: number; // số lượng kỳ lân (>= 0)
  unicornCompanies?: UnicornCompany[];
  coreTech: number; // 0–100 (>= 75 kích hoạt Lá chắn Silicon)
  siliconShieldActive: boolean;
  techTransfer: 0 | 1; // ép FDI chuyển giao công nghệ
  antitrust: number; // 0–1 siết chống độc quyền
  aiRegulation?: AiRegulation;
  aiLaborPolicy?: AiLaborPolicy;
}

export type DemographicStage =
  | 'youthBulge'
  | 'demographicDividend'
  | 'middleIncomeAging'
  | 'superAged';

export type HousingPolicy = 'market' | 'tokyoZoning' | 'viennaSocial' | 'singaporeHdb';
export type WelfareModelId = 'nordic' | 'continental' | 'liberal' | 'eastAsian';

export interface DemographicsState {
  young: number; // triệu người (0–17)
  working: number; // triệu người (18–64)
  elderly: number; // triệu người (65+)
  tfr: number; // tỷ suất sinh (0.8–5.0)
  eduQuality: number; // 0–100
  retireAge: number; // 60–68
  immigrationPolicy: number; // -1.0..+1.0 (đồng bộ netMigration sang state.population)
  stage: DemographicStage;
  housingMultiple?: number; // bội số giá nhà/thu nhập trung vị
  householdDebtToGdp?: number; // tỷ lệ nợ hộ gia đình/GDP, %
  housingSupply?: number; // mức đáp ứng nguồn cung nhà ở, 0–100
  housingPolicy?: HousingPolicy;
  welfareModel?: WelfareModelId;
  pensionBalance?: number; // thặng dư/thâm hụt theo quý, tỷ
  longTermCareCost?: number; // chi chăm sóc dài hạn theo quý, tỷ
}

export type EnergyMixId = 'fossil' | 'renewable' | 'nuclear';

export interface ResourcesClimateState {
  resStock: number; // 0–100 trữ lượng tài nguyên chiến lược
  resExploit: number; // 0–1 tốc độ khai thác xuất khẩu
  energyMix: EnergyMixId;
  energyDemand: number;
  energySupply: number;
  energyImport: number; // 0–1 tỷ lệ nhập khẩu
  greenRatio: number; // 0–100 (% năng lượng sạch)
  climateRisk: number; // 0–100 (CBAM nếu greenRatio < 30; thiên tai khi > 40)
  nuclearBuildTurnsLeft: number;
  swfActive?: boolean;
  swfBalance?: number;
  swfRuleBroken?: boolean;
}

export type PppModelId = 'public' | 'bot' | 'bt' | 'boo';

export type InfraProjectId =
  | 'northSouthExpressway'
  | 'mountainTunnel'
  | 'deepWaterPort'
  | 'cleanGridHub'
  | 'metroRail';

export type InfraStage = 'building' | 'operating' | 'transferred' | 'privateOwned';

export interface InfraProjectState {
  id: InfraProjectId;
  model: PppModelId;
  stage: InfraStage;
  startedTurn: number;
  buildTurnsLeft: number;
  totalBuildTurns: number;
  operateTurnsLeft: number;
  totalOperateTurns: number;
}

export interface Economy {
  taxes: TaxRates;
  budget: Record<MinistryId, number>;
  lastReport: FiscalReport | null;
  annualRevenueBaseline: number;
  centralBankIndependent: boolean;
  currency: 'national' | 'motherCurrency' | 'dollarized' | 'newCurrency';
  deficitStreak: number;
  highInflationStreak: number;
  imfProgram: { active: boolean; turnsLeft: number } | null;
  /** Estimated share of economic activity outside formal tax reporting (0–100). */
  shadowEconomy?: number;
  /** OECD-style corporate minimum: no global floor, 15%, or 18%. */
  globalMinTax?: 'none' | 'qdmttOnly' | 'qdmttSbsQti';
  digitalCurrency?: DigitalCurrency;
  infraProjects?: InfraProjectState[];
}

export interface EnactedPolicy {
  id: string;
  enactedTurn: number;
  strength: number;
  lagRemaining: number;
  active: boolean;
}

export interface Policies {
  enacted: Record<string, EnactedPolicy>;
  locked: string[];
}

export interface PolicyNode {
  id: string;
  ministry: MinistryId;
  branch: 1 | 2;
  tier: 1 | 2 | 3;
  name: string;
  description: string;
  pcCost: number;
  budgetCost: number;
  upkeep: number;
  baseLag: number;
  sensitive: boolean;
  constitutional: boolean;
  requires: string[];
  excludes: string[];
  minFunding: number;
  effects: Effect[];
  ongoing: Effect[];
  factionReactions: Partial<Record<FactionId, number>>;
  newbornOnly?: boolean;
}

export type PolicyCondition = Condition;
