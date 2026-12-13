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
  spending: Record<MinistryId | 'payroll' | 'interest', number>;
  balance: number;
  borrowed: number;
  printed: number;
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
