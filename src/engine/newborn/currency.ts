import type { Economy, GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

export type NewbornCurrencyRegime = Extract<
  Economy['currency'],
  'motherCurrency' | 'dollarized' | 'newCurrency'
>;

export function selectCurrencyRegime(
  state: GameState,
  regime: NewbornCurrencyRegime,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chế độ tiền tệ này chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  if (state.economy.currency === regime) {
    return { ok: false, error: 'Quốc gia đang áp dụng chế độ tiền tệ này.', state };
  }

  const pcCost = 6;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để cải tổ chế độ tiền tệ.`, state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.economy.currency = regime;

  if (regime === 'motherCurrency') {
    next.economy.centralBankIndependent = false;
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit - 6, 0, 100));
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + 0.3, -10, 15));
  } else if (regime === 'dollarized') {
    next.economy.centralBankIndependent = true;
    next.macro.inflation = round1(clamp(Math.min(next.macro.inflation, 2.4), 0, 100));
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit - 5, 0, 100));
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + 6, 0, 100));
  } else {
    // newCurrency
    next.economy.centralBankIndependent = false;
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + 12, 0, 100));
    if (next.resources.treasury < 80) {
      next.events.flags.newCurrencyShockTurns = 2;
      next.macro.inflation = round1(clamp(next.macro.inflation + 4.5, 0, 100));
      next.macro.stability = round1(clamp(next.macro.stability - 4, 0, 100));
    } else {
      next.macro.inflation = round1(clamp(next.macro.inflation + 1.5, 0, 100));
    }
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'economy' as const,
      text: `Chuyển đổi chế độ tiền tệ sang ${
        regime === 'motherCurrency'
          ? 'Tiền Quốc gia cũ'
          : regime === 'dollarized'
            ? 'Đô la hóa (Ngoại tệ mạnh)'
            : 'Đồng tiền Quốc gia mới'
      }.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function toggleGrayEconomy(state: GameState): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chức năng chỉ dành cho Quốc gia mới nổi.', state };
  }
  const pcCost = 3;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const current = Boolean(next.events.flags.grayEconomyActive);
  next.events.flags.grayEconomyActive = !current;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'economy' as const,
      text: !current
        ? 'Kích hoạt mạng lưới Kinh tế xám & công ty bình phong để lách cô lập khỏi Hệ thống Thanh toán Liên ngân hàng Toàn cầu (IBN).'
        : 'Đóng mạng lưới Kinh tế xám, đưa giao thương về chuẩn minh bạch.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickCurrencyEffects(state: GameState): GameState {
  if (!state.newborn) return state;

  const next = structuredClone(state);
  const nb = next.newborn!;

  if (next.economy.currency === 'motherCurrency' && nb.motherHostility >= 60) {
    // Quốc gia cũ bóp thanh khoản
    next.macro.inflation = round1(clamp(next.macro.inflation + 1.2, 0, 100));
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.3, -10, 15));
  } else if (next.economy.currency === 'dollarized') {
    next.macro.inflation = round1(clamp(next.macro.inflation - 0.4, 0.5, 100));
  } else if (next.economy.currency === 'newCurrency') {
    const shockTurns = Number(next.events.flags.newCurrencyShockTurns ?? 0);
    if (shockTurns > 0) {
      next.macro.inflation = round1(clamp(next.macro.inflation + 2.0, 0, 100));
      next.events.flags.newCurrencyShockTurns = shockTurns - 1;
    }
  }

  if (next.events.flags.grayEconomyActive) {
    const grayIncome = round1(next.economy.annualRevenueBaseline * 0.04);
    next.resources.treasury = round1(next.resources.treasury + grayIncome);
    next.macro.corruption = round1(clamp(next.macro.corruption + 1.5, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 0.8, 0, 100));
  }

  return next;
}
