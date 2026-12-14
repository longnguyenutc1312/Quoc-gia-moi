import type {
  Bureaucracy,
  DerivedModifiers,
  FiscalReport,
  GameState,
  MinistryId,
} from '@/types';
import { BALANCE } from '@/data/balance';
import { MINISTRIES, POLICY_MAP } from '@/data';
import { clamp, round1, round2 } from '@/engine/core/math';
import { getMinistryEfficiency } from '@/engine/cabinet/efficiency';
import { getWorldOrderModifiers } from '@/engine/world/globalOrder';
import { getAnnualInterestRate } from './debt';
import { calculatePensionBalance } from './demographics';
import { calculateTaxRevenue, type TaxRevenueResult } from './taxes';

export type FundingTier = 'cut' | 'maintain' | 'invest';

export function getFundingTier(pct: number): FundingTier {
  if (pct < BALANCE.BUDGET_CUT_THRESHOLD) return 'cut';
  if (pct > BALANCE.BUDGET_INVEST_THRESHOLD) return 'invest';
  return 'maintain';
}

export function computePayrollShare(bureaucracy: Bureaucracy, corruption: number): number {
  const patronageAdd = bureaucracy.recruitment === 'patronage' ? 14 : 0;
  const sizeFactor = (bureaucracy.size - 40) * 0.35;
  const corruptionFactor = corruption * 0.45;
  const eGovReduction = bureaucracy.eGov ? 8 : 0;
  return round1(clamp(22 + patronageAdd + sizeFactor + corruptionFactor - eGovReduction, 15, BALANCE.MAX_PAYROLL_SHARE));
}

export interface BudgetSummary {
  taxResult: TaxRevenueResult;
  report: FiscalReport;
  totalRevenue: number;
  totalSpending: number;
  payrollShare: number;
}

export function calculateBudgetSummary(
  state: GameState,
  derived: DerivedModifiers,
  printedThisTurn = 0,
): BudgetSummary {
  const taxResult = calculateTaxRevenue(state, derived);
  // State capture inflates procurement/public-project costs; competitive pay
  // increases routine payroll while reducing illicit leakage over time.
  const capture = state.bureaucracy.stateCapture ?? 20;
  const adminMult = clamp(
    derived.values.adminCostMult * (1 + Math.max(0, capture - 40) * 0.002),
    0.5,
    2.0,
  );
  const coupProofDefenseMult =
    state.security.military.doctrine === 'counterweightGuard' ||
    state.security.military.doctrine === 'divideRule'
      ? 2.0
      : 1.0;

  const worldMods = getWorldOrderModifiers(state);
  const ministrySpending = {} as Record<MinistryId, number>;
  let ministryTotal = 0;

  for (const meta of MINISTRIES) {
    const pct = clamp(state.economy.budget[meta.id] ?? 100, 0, 150) / 100;
    const defenseMult =
      meta.id === 'defense' ? coupProofDefenseMult * worldMods.militaryCostMult : 1;
    const cost = round2(meta.baseQuarterlyCost * pct * adminMult * defenseMult);
    ministrySpending[meta.id] = cost;
    ministryTotal += cost;
  }

  let policyUpkeep = 0;
  for (const enacted of Object.values(state.policies.enacted)) {
    if (!enacted.active) continue;
    const node = POLICY_MAP[enacted.id];
    if (node) policyUpkeep += node.upkeep;
  }
  const acaUpkeepRate = state.bureaucracy.antiCorruptionModel === 'independentAca'
    ? 0.025
    : state.bureaucracy.antiCorruptionModel === 'capturedAca'
      ? 0.01
      : state.bureaucracy.antiCorruptionModel === 'topDown'
        ? 0.005
        : 0;
  const antiCorruptionUpkeep = round2(ministryTotal * acaUpkeepRate);

  const payrollShare = round1(clamp(
    computePayrollShare(state.bureaucracy, state.macro.corruption) +
      (state.bureaucracy.competitiveCivilPay ? 8 : 0) +
      (state.bureaucracy.stateCapture ?? 20) * 0.08,
    15, BALANCE.MAX_PAYROLL_SHARE,
  ));
  // Chi thường xuyên (lương bộ máy + duy trì chính sách) tỷ lệ theo payrollShare
  const payrollCost = round2(
    (ministryTotal * (payrollShare / 100) * 0.55) + policyUpkeep + antiCorruptionUpkeep,
  );

  const annualRate = getAnnualInterestRate(state.macro.creditRating, state.core.ruleOfLaw);
  const quarterlyInterest = round2(
    (state.macro.publicDebt * annualRate) / BALANCE.QUARTERS_PER_YEAR,
  );

  // Chi chương trình chuyên sâu Phase 6 (R&D, Xanh hóa, Khuyến sinh) hạch toán 1 lần tại đây
  const prog = state.macroLevers?.programSpending;
  const programRate = prog ? clamp(prog.rd + prog.green + prog.natalBonus, 0, 0.35) : 0;
  const programsCost = round2(
    (state.macro.gdp * programRate) / BALANCE.QUARTERS_PER_YEAR,
  );

  // Ngân sách chung tự bù phần thiếu hụt PAYG (kiểu Bundeszuschuss).
  // Phần này được tách trong báo cáo thay vì buộc người chơi chọn phương án ở UI.
  const demo = state.demographics;
  const pensionTaxSubsidy = demo ? round2(Math.max(0, -calculatePensionBalance(state))) : 0;

  const rawSpending = ministryTotal + payrollCost + quarterlyInterest + programsCost + pensionTaxSubsidy;
  const corruptionLeak = round2(
    rawSpending * (state.macro.corruption * BALANCE.CORRUPTION_LEAK_PER_POINT) *
      (1 + (state.bureaucracy.stateCapture ?? 20) / 100),
  );
  const totalSpending = round1(rawSpending + corruptionLeak);

  const financeEff = getMinistryEfficiency(state, 'finance');
  const effectiveRevenue = round1(taxResult.totalRevenue * financeEff);
  const balance = round1(effectiveRevenue - totalSpending);
  const cashAfterBalance = state.resources.treasury + balance + printedThisTurn;
  const borrowed = cashAfterBalance < 0 ? round1(Math.abs(cashAfterBalance)) : 0;

  const report: FiscalReport = {
    turn: state.calendar.turn,
    revenue: taxResult.revenue,
    lafferLoss: taxResult.lafferLoss,
    corruptionLeak,
    spending: {
      ...ministrySpending,
      payroll: payrollCost,
      interest: quarterlyInterest,
      ...(prog ? { programs: programsCost } : {}),
      ...(demo ? { pension: pensionTaxSubsidy } : {}),
    },
    balance,
    borrowed,
    printed: printedThisTurn,
  };

  return {
    taxResult,
    report,
    totalRevenue: effectiveRevenue,
    totalSpending,
    payrollShare,
  };
}
