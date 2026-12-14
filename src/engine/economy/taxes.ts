import type { DerivedModifiers, GameState, TaxRates } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { computeUnicornMacroImpact, ensureUnicornCompanies } from './unicorns';

export interface TaxRevenueResult {
  revenue: Record<keyof TaxRates, number>;
  totalRevenue: number;
  lafferLoss: number;
  capitalFlight: boolean;
  socialContractPenalty: boolean;
}

/**
 * Đường cong Laffer cho thuế Doanh nghiệp và Tài sản:
 * revenueFactor(t) = t * max(0, 1 - 7.02 * max(0, t - 0.25)^2)
 * Đạt đỉnh tại t ≈ 0.40 (40%).
 */
export function lafferFactor(rate: number): number {
  const t = clamp(rate, 0, 1);
  const excess = Math.max(0, t - BALANCE.LAFFER_THRESHOLD);
  const penalty = BALANCE.LAFFER_COEFF * excess * excess;
  return Math.max(0, t * Math.max(0, 1 - penalty));
}

export function calculateTaxRevenue(
  state: GameState,
  derived: DerivedModifiers,
): TaxRevenueResult {
  const { taxes } = state.economy;
  // Informality below 50% is part of the baseline economy; only its excess
  // erodes the declared tax base, gradually (up to half at 100% shadow share).
  const shadowExcess = Math.max(0, clamp(state.economy.shadowEconomy ?? 18, 0, 100) - 50);
  const shadowFactor = 1 - shadowExcess * 0.01;
  // QDMTT collects the difference to the 15% floor. SBS/QTI coordinates
  // supplementary rules but does not raise that floor to 18%.
  const minimumRate = state.economy.globalMinTax === 'none' ? 0 : 0.15;
  const effectiveCorpRate = taxes.corporate;
  const quarterlyGdp = state.macro.gdp / BALANCE.QUARTERS_PER_YEAR;
  const digitalTaxBoost = state.economy.digitalCurrency === 'surveillanceCbdc' ? 1.05 : 1;
  const collectionEff = clamp(
    derived.values.taxCollectionEff *
      (0.85 + (state.bureaucracy.efficiency / 100) * 0.25) *
      (state.bureaucracy.eGov ? 1.08 : 1) * digitalTaxBoost,
    0.5,
    1.5,
  );

  const corpIdeal = quarterlyGdp * BALANCE.TAX_BASE_SHARE.corporate * effectiveCorpRate * collectionEff * shadowFactor;
  const corpActual =
    quarterlyGdp * BALANCE.TAX_BASE_SHARE.corporate * lafferFactor(effectiveCorpRate) * collectionEff * shadowFactor;
  const qdmttTopUp = quarterlyGdp * BALANCE.TAX_BASE_SHARE.corporate *
    Math.max(0, minimumRate - taxes.corporate) * collectionEff * shadowFactor;

  const propIdeal = quarterlyGdp * BALANCE.TAX_BASE_SHARE.property * taxes.property * collectionEff * shadowFactor;
  const propActual =
    quarterlyGdp * BALANCE.TAX_BASE_SHARE.property * lafferFactor(taxes.property) * collectionEff * shadowFactor;

  const incomeActual =
    quarterlyGdp * BALANCE.TAX_BASE_SHARE.income * clamp(taxes.income, 0, 0.8) * collectionEff * shadowFactor;

  // VAT ổn định, ít trốn thuế nhưng chịu suy giảm nhẹ nếu công dân quá bất mãn
  const vatActual =
    quarterlyGdp * BALANCE.TAX_BASE_SHARE.vat * clamp(taxes.vat, 0, 0.5) * collectionEff * shadowFactor;

  const hasFinancialCenter = Boolean(state.policies.enacted['fin_b1_t3']?.active);
  const capitalFlight =
    !hasFinancialCenter &&
      (effectiveCorpRate > BALANCE.CAPITAL_FLIGHT_CORP_TAX ||
      taxes.property > BALANCE.CAPITAL_FLIGHT_PROP_TAX);

  const flightMult = capitalFlight ? 0.9 : 1;
  const socialContractPenalty =
    state.population.citizens.satisfaction < BALANCE.SOCIAL_CONTRACT_BREACH_SATISFACTION;
  const contractMult = socialContractPenalty ? 1 - BALANCE.SOCIAL_CONTRACT_TAX_PENALTY : 1;

  const unicornTaxBonus = state.industrial
    ? computeUnicornMacroImpact(ensureUnicornCompanies(state.industrial)).taxBonus
    : 0;

  const revenue: Record<keyof TaxRates, number> = {
    corporate: round2((corpActual + qdmttTopUp) * flightMult * contractMult + unicornTaxBonus),
    income: round2(incomeActual * contractMult),
    vat: round2(vatActual * contractMult),
    property: round2(propActual * flightMult * contractMult),
  };

  const totalRevenue = round1(
    revenue.corporate + revenue.income + revenue.vat + revenue.property,
  );
  const lafferLoss = round1(
    Math.max(0, corpIdeal - corpActual) + Math.max(0, propIdeal - propActual),
  );

  return {
    revenue,
    totalRevenue,
    lafferLoss,
    capitalFlight,
    socialContractPenalty,
  };
}
