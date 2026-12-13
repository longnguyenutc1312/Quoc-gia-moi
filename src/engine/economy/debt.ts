import type { CreditRating, DerivedModifiers, FiscalReport, GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';

const RATING_ORDER: CreditRating[] = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'];

export function getAnnualInterestRate(rating: CreditRating, ruleOfLaw: number): number {
  const base = BALANCE.CREDIT_INTEREST_RATES[rating];
  // Pháp quyền > 75 giảm lãi suất 10%, < 35 tăng lãi suất 20%
  const lawFactor = ruleOfLaw > 75 ? 0.9 : ruleOfLaw < 35 ? 1.2 : 1.0;
  return round2(base * lawFactor * 100) / 100;
}

export function evaluateCreditRating(
  debtToGdp: number,
  deficitStreak: number,
  inflation: number,
  ruleOfLaw: number,
): CreditRating {
  let score = 0; // 0 = AAA, tăng dần = xấu đi
  if (debtToGdp > 1.2) score += 4;
  else if (debtToGdp > 0.9) score += 3;
  else if (debtToGdp > 0.65) score += 2;
  else if (debtToGdp > 0.4) score += 1;

  if (deficitStreak >= 3) score += 3;
  else if (deficitStreak === 2) score += 2;
  else if (deficitStreak === 1) score += 1;

  if (inflation > 25) score += 2;
  else if (inflation > 10) score += 1;

  if (ruleOfLaw < 35) score += 1;
  else if (ruleOfLaw >= 75) score -= 1;

  const idx = clamp(score, 0, RATING_ORDER.length - 1);
  return RATING_ORDER[idx];
}

export function applyFiscalResolution(
  state: GameState,
  report: FiscalReport,
  totalRevenue: number,
): GameState {
  const next = structuredClone(state);
  const rawTreasury = round1(next.resources.treasury + report.balance);

  if (rawTreasury < 0) {
    const borrowed = round1(Math.abs(rawTreasury));
    next.resources.treasury = 0;
    next.macro.publicDebt = round1(next.macro.publicDebt + borrowed);
    next.economy.deficitStreak += 1;
  } else {
    next.resources.treasury = rawTreasury;
    if (report.balance >= 0) {
      next.economy.deficitStreak = 0;
    } else {
      next.economy.deficitStreak += 1;
    }
  }

  // Cập nhật baseline doanh thu năm theo đà thu hiện tại
  next.economy.annualRevenueBaseline = round1(
    Math.max(40, next.economy.annualRevenueBaseline * 0.7 + totalRevenue * 4 * 0.3),
  );
  next.economy.lastReport = report;

  const debtToGdp = next.macro.gdp > 0 ? next.macro.publicDebt / next.macro.gdp : 1.5;
  next.macro.creditRating = evaluateCreditRating(
    debtToGdp,
    next.economy.deficitStreak,
    next.macro.inflation,
    next.core.ruleOfLaw,
  );

  return next;
}

export function canPrintMoney(
  state: GameState,
  derived: DerivedModifiers,
): { ok: boolean; reason?: string } {
  if (state.economy.centralBankIndependent) {
    return {
      ok: false,
      reason: 'Ngân hàng Trung ương Độc lập đang khóa quyền tự ý in tiền.',
    };
  }
  if (!derived.capabilities.has('printMoney')) {
    return {
      ok: false,
      reason: 'Thể chế hiện tại không cho phép nguyên thủ tự ý phát hành tiền.',
    };
  }
  return { ok: true };
}

export function executePrintMoney(
  state: GameState,
  derived: DerivedModifiers,
): { state: GameState; printedAmount: number; error?: string } {
  const check = canPrintMoney(state, derived);
  if (!check.ok) {
    return { state, printedAmount: 0, error: check.reason };
  }

  const next = structuredClone(state);
  const amount = round1(next.economy.annualRevenueBaseline * BALANCE.PRINT_MONEY_SHARE);
  next.resources.treasury = round1(next.resources.treasury + amount);
  next.macro.inflation = round2(
    clamp(next.macro.inflation + BALANCE.PRINT_MONEY_INFLATION_SPIKE, 0, 150),
  );
  next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety - 4, 0, 100));
  next.factions.middleClass.approval = round1(
    clamp(next.factions.middleClass.approval - 6, 0, 100),
  );
  next.factions.international.approval = round1(
    clamp(next.factions.international.approval - 5, 0, 100),
  );
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'economy' as const,
      text: `Phát hành tiền tệ khẩn cấp (+${amount} tỷ), đẩy lạm phát lên ${next.macro.inflation}%.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next, printedAmount: amount };
}
