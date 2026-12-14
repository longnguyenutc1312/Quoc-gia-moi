import type { GameState } from '@/types';
import { clamp, round2 } from '@/engine/core/math';

export function computeNextInflation(state: GameState): {
  inflation: number;
  highInflationStreak: number;
} {
  const current = state.macro.inflation;
  const targetAnchor = state.economy.centralBankIndependent ? 2.4 : 3.5;

  // Tăng trưởng quá nóng đẩy lạm phát tăng
  const overheat = Math.max(0, state.macro.gdpGrowth - 4.5) * 0.35;
  // VAT cao đẩy giá tiêu dùng tăng
  const vatPush = Math.max(0, state.economy.taxes.vat - 0.12) * 8;
  // Phase 6: Đường cong Phillips (thất nghiệp thấp đẩy lạm phát) & lãi suất NHTW R
  const u = state.macro.unemployment ?? 0.055;
  const phillipsPush = (0.05 - u) * 15;
  const interestRate = state.macroLevers?.interestRate ?? 0.05;
  const interestCool = (interestRate - 0.05) * 28;
  const cryptoExposure = state.economy.digitalCurrency === 'cryptoFriendly' ? 1 : 0;
  const debtRatio = state.macro.publicDebt / Math.max(1, state.macro.gdp);
  // Crypto-heavy systems transmit asset volatility to prices when public debt is high.
  const cryptoVolatilityPush = cryptoExposure && debtRatio > 0.8 ? 0.8 + (debtRatio - 0.8) * 2 : 0;
  // Ngân hàng trung ương độc lập kéo lạm phát về neo nhanh hơn
  const revertSpeed = state.economy.centralBankIndependent ? 0.35 : 0.15;
  const next =
    current +
    (targetAnchor - current) * revertSpeed +
    overheat +
    vatPush +
    phillipsPush -
    interestCool +
    cryptoVolatilityPush;

  const inflation = round2(clamp(next, -2, 150));
  const highInflationStreak =
    inflation >= 12 ? state.economy.highInflationStreak + 1 : 0;

  return { inflation, highInflationStreak };
}
