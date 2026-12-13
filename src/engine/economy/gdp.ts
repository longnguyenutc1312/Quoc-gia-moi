import type { DerivedModifiers, GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import type { TaxRevenueResult } from './taxes';

export interface GdpResult {
  gdp: number;
  gdpGrowth: number;
  gdpIndex: number;
}

export function computeNextGdp(
  state: GameState,
  taxResult: TaxRevenueResult,
  derived: DerivedModifiers,
  extraGrowthPct = 0,
): GdpResult {
  const { taxes, budget } = state.economy;

  // Thuế DN quá thấp kích thích nhẹ, quá cao kìm hãm tăng trưởng
  const corpTaxEffect = (0.22 - taxes.corporate) * 4.5;
  const fdiBoost = (state.macro.investmentSafety - 50) * 0.03 * derived.values.fdiMult;
  const financeBudgetBonus =
    budget.finance > BALANCE.BUDGET_INVEST_THRESHOLD
      ? 0.35
      : budget.finance < BALANCE.BUDGET_CUT_THRESHOLD
        ? -0.45
        : 0;

  const capitalFlightPenalty = taxResult.capitalFlight ? -1.4 : 0;
  const inflationDrag = Math.max(0, state.macro.inflation - 7) * -0.18;
  const redTapeDrag = Math.max(0, state.bureaucracy.redTape - 30) * -0.025;
  const corruptionDrag = Math.max(0, state.macro.corruption - 20) * -0.02;
  const foreignSatisfaction = (state.population.foreigners.satisfaction - 50) * 0.015;

  // Phase 6: Lãi suất NHTW & Tỷ giá hối đoái
  const interestRate = state.macroLevers?.interestRate ?? 0.05;
  const exchangeRate = state.macroLevers?.exchangeRate ?? 1.0;
  const interestDrag = (0.05 - interestRate) * 18;
  const exchangeExportBoost = (1.0 - exchangeRate) * 4.5;

  const targetGrowth =
    2.6 +
    corpTaxEffect +
    fdiBoost +
    financeBudgetBonus +
    capitalFlightPenalty +
    inflationDrag +
    redTapeDrag +
    corruptionDrag +
    foreignSatisfaction +
    interestDrag +
    exchangeExportBoost +
    extraGrowthPct;

  // Làm mượt đà thay đổi tăng trưởng qua các quý
  const smoothed = state.macro.gdpGrowth * 0.45 + targetGrowth * 0.55;
  const gdpGrowth = round2(clamp(smoothed, -12, 14));

  const quarterlyFactor = 1 + gdpGrowth / 100 / BALANCE.QUARTERS_PER_YEAR;
  const gdp = round1(Math.max(100, state.macro.gdp * quarterlyFactor));
  const gdpIndex = round1(clamp((gdp / BALANCE.STARTING_GDP) * 55 + gdpGrowth * 2.2, 5, 100));

  return { gdp, gdpGrowth, gdpIndex };
}
