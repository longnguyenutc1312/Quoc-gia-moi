import type { GameState, MinisterIdeology, MinistryId } from '@/types';
import { MINISTER_POOL, MINISTRY_MAP, toMinisterInstance } from '@/data';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { ensureCabinetState } from './appoint';
import { getCabinetCorruptionPressure } from './efficiency';

const ALL_MINISTRIES: MinistryId[] = ['finance', 'interior', 'defense', 'justice', 'foreign'];

export interface CabinetTickResult {
  state: GameState;
  coupTriggered: 'coup' | 'partyPurge' | null;
  noConfidenceTriggered: boolean;
  triggeredAlerts: string[];
}

/**
 * Mô phỏng biến động Loyalty và hành vi phản bội / đâm sau lưng của 5 Bộ trưởng mỗi Quý.
 */
export function tickCabinet(
  state: GameState,
  ideologyDeltas?: Partial<Record<MinisterIdeology, number>>,
): CabinetTickResult {
  const next = structuredClone(state);
  next.cabinet = ensureCabinetState(next);

  if (next.cabinet.recentScapegoatPenaltyTurns > 0) {
    next.cabinet.recentScapegoatPenaltyTurns = Math.max(
      0,
      next.cabinet.recentScapegoatPenaltyTurns - 1,
    );
  }

  // Tác động tham nhũng từ nội các lên tham nhũng quốc gia
  const corrPressure = getCabinetCorruptionPressure(next);
  if (corrPressure !== 0) {
    next.macro.corruption = round1(clamp(next.macro.corruption + corrPressure, 0, 100));
  }

  let coupTriggered: 'coup' | 'partyPurge' | null = null;
  let noConfidenceTriggered = false;
  const triggeredAlerts: string[] = [];

  for (const mId of ALL_MINISTRIES) {
    const minister = next.cabinet.ministers[mId];
    minister.tenureTurns += 1;
    if (minister.ultimatumCooldown > 0) {
      minister.ultimatumCooldown -= 1;
    }

    const budgetPct = next.economy.budget[mId] ?? 100;
    if (budgetPct < 80) {
      minister.lowBudgetStreak = (minister.lowBudgetStreak ?? 0) + 1;
    } else {
      minister.lowBudgetStreak = 0;
    }

    // Công thức biến động Loyalty_i:
    // Delta_Loy_i = 2.0 * (Ngân_sách_Bộ / 100 - 1.0) + Ideology_Delta - 0.5 * Ambition
    const budgetDelta = 2.0 * (budgetPct / 100 - 1.0);
    const ideoDelta = ideologyDeltas?.[minister.ideology] ?? 0;
    const ambitionDecay = 0.5 * minister.ambition;
    const deltaLoyalty = budgetDelta + ideoDelta - ambitionDecay;

    minister.loyalty = round1(clamp(minister.loyalty + deltaLoyalty, 0, 100));

    // 1. Tối hậu thư ngân sách khi cắt ngân sách >= 2 Quý liên tiếp
    if ((minister.lowBudgetStreak ?? 0) >= 2 && minister.ultimatumCooldown === 0) {
      minister.ultimatumCooldown = 4;
      const msg = `${minister.title} ${minister.name} gửi tối hậu thư phản đối việc cắt giảm ngân sách ${MINISTRY_MAP[mId].shortName} liên tiếp.`;
      triggeredAlerts.push(msg);
      next.log = [
        { turn: next.calendar.turn, category: 'cabinet' as const, text: msg },
        ...next.log,
      ].slice(0, 50);
    }

    // 2. Âm mưu Đảo chính / Bất tín nhiệm (kiểm tra trước từ chức để không bỏ sót khủng hoảng nặng nhất)
    if (mId === 'defense' && minister.loyalty < 15 && minister.ambition >= 7) {
      coupTriggered = next.setup.regime === 'oneParty' ? 'partyPurge' : 'coup';
      const msg = `${minister.name} phát động binh biến từ Bộ Quốc phòng do bất mãn tột độ!`;
      triggeredAlerts.push(msg);
      next.log = [
        { turn: next.calendar.turn, category: 'security' as const, text: msg },
        ...next.log,
      ].slice(0, 50);
      continue;
    }

    if (
      (mId === 'finance' || mId === 'foreign') &&
      minister.loyalty < 15 &&
      minister.ambition >= 8 &&
      next.macro.approval < 40
    ) {
      noConfidenceTriggered = true;
      const msg = `${minister.name} tách phe và kích động bỏ phiếu bất tín nhiệm khi Lòng dân xuống thấp!`;
      triggeredAlerts.push(msg);
      next.log = [
        { turn: next.calendar.turn, category: 'cabinet' as const, text: msg },
        ...next.log,
      ].slice(0, 50);
      continue;
    }

    // 3. Từ chức Công khai (Loyalty < 20) -> Lòng dân -15, PC -10, buộc thay người mới
    if (minister.loyalty < 20) {
      next.macro.approval = round1(clamp(next.macro.approval - 15, 0, 100));
      next.resources.politicalCapital = round1(
        Math.max(0, next.resources.politicalCapital - 10),
      );
      const fallback = MINISTER_POOL.find((c) => c.ministry === mId && c.id !== minister.id);
      const msg = `${minister.name} tổ chức họp báo từ chức công khai và chỉ trích Chính phủ (Lòng dân -15, Vốn CT -10).`;
      triggeredAlerts.push(msg);
      next.log = [
        { turn: next.calendar.turn, category: 'cabinet' as const, text: msg },
        ...next.log,
      ].slice(0, 50);
      if (fallback) {
        next.cabinet.ministers[mId] = toMinisterInstance(fallback);
      }
      continue;
    }

    // 4. Rò rỉ Hồ sơ Mật (Loyalty < 35 && Ambition >= 6) -> 40% xác suất Pop -10
    if (minister.loyalty < 35 && minister.ambition >= 6) {
      const { value, nextState } = nextFloat(next.rngState);
      next.rngState = nextState;
      if (value < 0.4) {
        next.macro.approval = round1(clamp(next.macro.approval - 10, 0, 100));
        next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat + 10, 0, 100));
        const msg = `Nghi vấn ${minister.name} tuồn hồ sơ mật cho báo chí gây rúng động dư luận (Lòng dân -10).`;
        triggeredAlerts.push(msg);
        next.log = [
          { turn: next.calendar.turn, category: 'cabinet' as const, text: msg },
          ...next.log,
        ].slice(0, 50);
      }
    }
  }

  return {
    state: next,
    coupTriggered,
    noConfidenceTriggered,
    triggeredAlerts,
  };
}
