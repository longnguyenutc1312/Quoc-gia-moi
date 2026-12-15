import type {
  DemographicStage,
  DemographicsState,
  GameState,
  IndustrialState,
  MacroPolicyLevers,
  ResourcesClimateState,
} from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { createRng } from '@/engine/core/rng';
import { createUnicornCompany, ensureUnicornCompanies } from './unicorns';

export function classifyDemographicStage(
  demographics: Pick<DemographicsState, 'young' | 'working' | 'elderly' | 'tfr'>,
  coreTech = 32,
): DemographicStage {
  const total = Math.max(0.1, demographics.young + demographics.working + demographics.elderly);
  const youngShare = demographics.young / total;
  const elderlyShare = demographics.elderly / total;
  const depRatio = (demographics.young + demographics.elderly) / Math.max(0.1, demographics.working);

  if (elderlyShare > 0.25 && demographics.tfr < 1.3) {
    return 'superAged';
  }
  if (youngShare > 0.35) {
    return 'youthBulge';
  }
  if (depRatio < 0.55) {
    return 'demographicDividend';
  }
  if (elderlyShare >= 0.15 && coreTech < 60) {
    return 'middleIncomeAging';
  }
  return 'demographicDividend';
}

export interface Phase6DefaultsBundle {
  macroExtensions: {
    gdpPpp: number;
    unemployment: number;
    gini: number;
    stagflation: boolean;
  };
  macroLevers: MacroPolicyLevers;
  industrial: IndustrialState;
  demographics: DemographicsState;
  resourcesClimate: ResourcesClimateState;
}

export function createDefaultPhase6State(
  gdp: number = BALANCE.STARTING_GDP,
  ruleOfLaw = 55,
  corruption = 25,
  randomizeWorld = false,
  seed = 0,
): Phase6DefaultsBundle {
  const random = createRng((seed + 999) >>> 0);
  const safeGdp = Math.max(100, gdp);
  const coreTech = randomizeWorld
    ? round1(20 + random() * 25)
    : round1(clamp(28 + (ruleOfLaw - 50) * 0.12 - corruption * 0.08, 12, 65));
  const initialUnicorns = randomizeWorld ? Math.floor(random() * 3) : 1;
  const resStock = randomizeWorld ? round1(30 + random() * 50) : 55;
  const greenRatio = randomizeWorld ? round1(15 + random() * 30) : 26;

  const demographicsBase: Omit<DemographicsState, 'stage'> = {
    young: 9.5,
    working: 25.0,
    elderly: 5.5,
    tfr: 2.05,
    eduQuality: round1(clamp(55 + (ruleOfLaw - 50) * 0.15, 25, 85)),
    retireAge: 60,
    immigrationPolicy: 0.1,
    housingMultiple: 4.5,
    householdDebtToGdp: 45,
    housingSupply: 55,
    housingPolicy: 'market',
    welfareModel: 'continental',
    pensionBalance: 0,
    longTermCareCost: 0,
  };

  return {
    macroExtensions: {
      gdpPpp: round1(safeGdp * 1.15),
      unemployment: randomizeWorld ? round2(0.04 + random() * 0.04) : 0.055,
      gini: round1(clamp(35 + corruption * 0.08, 25, 65)),
      stagflation: false,
    },
    macroLevers: {
      interestRate: 0.05,
      exchangeRate: 1.0,
      programSpending: {
        rd: 0.015,
        green: 0.01,
        natalBonus: 0.005,
        eduShare: 0.35,
        healthShare: 0.35,
      },
    },
    industrial: {
      fdiStock: round1(safeGdp * 0.12),
      unicorns: initialUnicorns,
      unicornCompanies: Array.from({ length: initialUnicorns }, (_, index) => createUnicornCompany(index, 1.1 + random() * 1.4, `_seed${seed}`)),
      coreTech,
      siliconShieldActive: coreTech >= 75,
      techTransfer: 0,
      antitrust: 0.35,
      aiRegulation: 'balanced',
      aiLaborPolicy: 'none',
    },
    demographics: {
      ...demographicsBase,
      stage: classifyDemographicStage(demographicsBase, coreTech),
    },
    resourcesClimate: {
      resStock,
      resExploit: 0.25,
      swfActive: false,
      swfBalance: 0,
      swfRuleBroken: false,
      energyMix: 'fossil',
      energyDemand: round1(safeGdp * 0.1),
      energySupply: round1(safeGdp * 0.108),
      energyImport: 0.25,
      greenRatio,
      climateRisk: 18,
      nuclearBuildTurnsLeft: 0,
    },
  };
}

export function ensurePhase6State(state: GameState): GameState {
  const defaults = createDefaultPhase6State(
    state.macro.gdp,
    state.core.ruleOfLaw,
    state.macro.corruption,
    false,
    state.setup.seed,
  );

  const next = structuredClone(state);
  next.economy.shadowEconomy = clamp(next.economy.shadowEconomy ?? 18, 0, 100);
  if (!['none', 'qdmttOnly', 'qdmttSbsQti'].includes(next.economy.globalMinTax ?? 'none')) {
    next.economy.globalMinTax = 'none';
  }
  next.economy.globalMinTax ??= 'none';
  next.bureaucracy.stateCapture = clamp(next.bureaucracy.stateCapture ?? 20, 0, 100);
  if (!['none', 'topDown', 'independentAca', 'capturedAca'].includes(next.bureaucracy.antiCorruptionModel ?? 'topDown')) {
    next.bureaucracy.antiCorruptionModel = 'topDown';
  }
  next.bureaucracy.antiCorruptionModel ??= 'topDown';
  next.bureaucracy.competitiveCivilPay ??= false;
  if (typeof next.macro.gdpPpp !== 'number') {
    next.macro.gdpPpp = defaults.macroExtensions.gdpPpp;
  }
  if (typeof next.macro.unemployment !== 'number') {
    next.macro.unemployment = defaults.macroExtensions.unemployment;
  }
  if (typeof next.macro.gini !== 'number') {
    next.macro.gini = defaults.macroExtensions.gini;
  }
  if (typeof next.macro.stagflation !== 'boolean') {
    next.macro.stagflation = false;
  }

  if (!next.macroLevers) {
    next.macroLevers = defaults.macroLevers;
  } else {
    next.macroLevers.interestRate = round2(clamp(next.macroLevers.interestRate ?? 0.05, 0.01, 0.25));
    next.macroLevers.exchangeRate = round2(clamp(next.macroLevers.exchangeRate ?? 1.0, 0.6, 1.5));
    next.macroLevers.programSpending = {
      ...defaults.macroLevers.programSpending,
      ...(next.macroLevers.programSpending ?? {}),
    };
  }

  if (!next.industrial) {
    next.industrial = defaults.industrial;
  } else if (!Array.isArray(next.industrial.unicornCompanies)) {
    next.industrial.unicornCompanies = ensureUnicornCompanies(next.industrial);
  }
  if (!['laissezFaire', 'balanced', 'strictEu'].includes(next.industrial.aiRegulation ?? 'balanced')) {
    next.industrial.aiRegulation = 'balanced';
  }
  next.industrial.aiRegulation ??= 'balanced';
  if (!['none', 'reskilling', 'robotTax', 'ubi'].includes(next.industrial.aiLaborPolicy ?? 'none')) {
    next.industrial.aiLaborPolicy = 'none';
  }
  next.industrial.aiLaborPolicy ??= 'none';
  if (!['none', 'cappedCbdc', 'surveillanceCbdc', 'cryptoFriendly'].includes(next.economy.digitalCurrency ?? 'none')) {
    next.economy.digitalCurrency = 'none';
  }
  next.economy.digitalCurrency ??= 'none';
  if (!Array.isArray(next.economy.infraProjects)) {
    next.economy.infraProjects = [];
  }
  if (!next.demographics) {
    next.demographics = defaults.demographics;
  } else {
    next.demographics = { ...defaults.demographics, ...next.demographics };
  }
  if (!next.resourcesClimate) {
    next.resourcesClimate = defaults.resourcesClimate;
  } else {
    next.resourcesClimate.swfActive ??= false;
    next.resourcesClimate.swfBalance ??= 0;
    next.resourcesClimate.swfRuleBroken ??= false;
  }

  return next;
}
