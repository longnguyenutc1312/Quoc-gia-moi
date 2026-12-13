import type { GameState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { advanceCalendar, getQuarterLabel } from '@/engine/core/calendar';
import { clamp, round1 } from '@/engine/core/math';
import { calculateBudgetSummary } from '@/engine/economy/budget';
import { applyFiscalResolution } from '@/engine/economy/debt';
import { computeNextGdp } from '@/engine/economy/gdp';
import { computeNextInflation } from '@/engine/economy/inflation';
import { drawConflictMemos } from '@/engine/events/deck';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { tickPolicies, tickTimedEffects } from '@/engine/policies/implementation';
import { updateRegions } from '@/engine/regions';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { applyMinistryAndMacroDrift } from '@/engine/stats/drift';
import { checkOutcome } from '@/engine/victory';

/**
 * Pipeline endTurn hoàn chỉnh cho Phase 2:
 * 1. Thu thuế Laffer & chi ngân sách 5 Bộ -> FiscalReport & nợ công
 * 2. Lạm phát & Tăng trưởng GDP
 * 3. Thực thi độ trễ Cây Chính sách & Hiệu ứng theo thời gian
 * 4. Drift 3 ngưỡng ngân sách 5 Bộ, bộ máy hành chính & 6 Nhóm lợi ích
 * 5. Cập nhật vùng miền & 5 Chỉ số cốt lõi
 * 6. Thu nhập Vốn chính trị (PC)
 * 7. Quyết toán Q4 & Rút Tờ trình Xung đột mới
 * 8. Kiểm tra Thắng / Thua, ghi TurnSnapshot và sang Quý mới
 */
export function endTurn(state: GameState): GameState {
  if (state.outcome) return state;

  const derived = computeDerivedModifiers(state.setup);

  // 1. Tài khóa: Thuế (Laffer) & Chi 5 Bộ
  const budgetSummary = calculateBudgetSummary(state, derived);
  let next = applyFiscalResolution(
    state,
    budgetSummary.report,
    budgetSummary.totalRevenue,
  );

  // 2. Lạm phát & GDP
  const infRes = computeNextInflation(next);
  next.macro.inflation = infRes.inflation;
  next.economy.highInflationStreak = infRes.highInflationStreak;

  const gdpRes = computeNextGdp(next, budgetSummary.taxResult, derived);
  next.macro.gdp = gdpRes.gdp;
  next.macro.gdpGrowth = gdpRes.gdpGrowth;
  next.macro.gdpIndex = gdpRes.gdpIndex;

  // 3. Cây Chính sách & Timed Effects
  next = tickPolicies(next);
  next = tickTimedEffects(next);

  // 4. Drift 5 Bộ, Bộ máy & 6 Nhóm lợi ích
  next = applyMinistryAndMacroDrift(next, derived);

  // 5. Vùng miền & Chỉ số cốt lõi
  next = updateRegions(next, derived);
  next.core = refreshCoreStats(next.core, next.population, next.territory);

  // 6. Vốn chính trị (PC)
  const pcGain = round1(
    (BALANCE.PC_BASE_INCOME + next.macro.approval / BALANCE.PC_APPROVAL_DIVISOR) *
      derived.values.pcIncomeMult,
  );
  next.resources.politicalCapital = round1(
    clamp(next.resources.politicalCapital + pcGain, 0, BALANCE.MAX_POLITICAL_CAPITAL),
  );

  // 7. Ghi nhận quyết toán Q4
  const isQ4 = next.calendar.quarter === 4;
  if (isQ4) {
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'economy' as const,
        text: `Quyết toán Năm ${next.calendar.year}: GDP ${next.macro.gdp} tỷ (${next.macro.gdpGrowth}%), Lạm phát ${next.macro.inflation}%, Tín nhiệm ${next.macro.creditRating}.`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  // 8. Kiểm tra Thắng / Thua trước khi sang lượt mới
  const outcome = checkOutcome(next);
  if (outcome) {
    next.outcome = outcome;
    next.status = outcome.kind;
  }

  // 9. Chuyển lịch & Rút Tờ trình Xung đột cho Quý mới (nếu còn chỗ)
  const nextCalendar = advanceCalendar(next.calendar);
  next.calendar = nextCalendar;

  if (!outcome) {
    const slotsAvailable = Math.max(0, 2 - next.events.hand.length);
    const drawCount = slotsAvailable > 0 ? (nextCalendar.quarter === 2 || nextCalendar.quarter === 3 ? Math.min(2, slotsAvailable) : 1) : 0;
    if (drawCount > 0) {
      const { drawn, nextRngState } = drawConflictMemos(next, drawCount);
      next.events.hand = [...next.events.hand, ...drawn];
      next.rngState = nextRngState;
    }
  }

  // 10. Ghi Snapshot
  const snapshot: TurnSnapshot = {
    turn: nextCalendar.turn,
    core: next.core,
    stability: next.macro.stability,
    approval: next.macro.approval,
    gdpGrowth: next.macro.gdpGrowth,
    inflation: next.macro.inflation,
    treasury: next.resources.treasury,
    corruption: next.macro.corruption,
  };

  const turnLog = {
    turn: nextCalendar.turn,
    category: 'policy' as const,
    text: `Bước sang ${getQuarterLabel(nextCalendar)} (Ngân sách ${budgetSummary.report.balance >= 0 ? '+' : ''}${budgetSummary.report.balance} tỷ, Vốn CT +${pcGain}).`,
  };

  next.history = [...next.history, snapshot];
  next.log = [turnLog, ...next.log].slice(0, 50);

  return next;
}
