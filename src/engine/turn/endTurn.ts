import type { GameState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { applyBureaucracyTick } from '@/engine/bureaucracy';
import { advanceCalendar, getQuarterLabel } from '@/engine/core/calendar';
import { clamp, round1 } from '@/engine/core/math';
import { calculateBudgetSummary } from '@/engine/economy/budget';
import { applyFiscalResolution } from '@/engine/economy/debt';
import { computeNextGdp } from '@/engine/economy/gdp';
import { computeNextInflation } from '@/engine/economy/inflation';
import { recomputeRecognitionLevel } from '@/engine/diplomacy/recognition';
import { tickRelations } from '@/engine/diplomacy/relations';
import { tickSanctions } from '@/engine/diplomacy/sanctions';
import { checkAndTriggerCrises, tickActiveCrises } from '@/engine/events/crises';
import { drawTurnEvents } from '@/engine/events/deck';
import {
  checkCoalitionStability,
  evaluateBudgetPromises,
} from '@/engine/legislature/coalition';
import { runElection } from '@/engine/legislature/elections';
import { applyMediaTick } from '@/engine/media';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { tickPolicies, tickTimedEffects } from '@/engine/policies/implementation';
import { updateRegions } from '@/engine/regions';
import { tickIntelligence } from '@/engine/security/intelligence';
import { tickMilitary } from '@/engine/security/military';
import { tickPolice } from '@/engine/security/police';
import { tickWar } from '@/engine/security/war';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { applyMinistryAndMacroDrift } from '@/engine/stats/drift';
import { tickMotherState } from '@/engine/newborn/motherState';
import { checkOutcome } from '@/engine/victory';

/**
 * Pipeline endTurn hoàn chỉnh cho Phase 3:
 * 1. Thu thuế Laffer & chi ngân sách 5 Bộ -> FiscalReport & nợ công
 * 2. Lạm phát & Tăng trưởng GDP
 * 3. Bộ máy hành chính (E-Gov, Cù nhầy, Sợ sai), Cây Chính sách & Timed Effects
 * 4. Đánh giá lời hứa ngân sách, độ bền liên minh & Tình trạng khẩn cấp
 * 5. Drift 5 Bộ, 6 Nhóm lợi ích & Truyền thông (Streisand, Headlines)
 * 6. Vùng miền & 5 Chỉ số cốt lõi
 * 7. Vốn chính trị (PC)
 * 8. Quyết toán Q4 & Bầu cử định kỳ (nếu đến hạn)
 * 9. Kiểm tra Thắng / Thua, ghi TurnSnapshot và sang Quý mới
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

  // 3. Hành chính, Cây Chính sách & Timed Effects
  next = applyBureaucracyTick(next, derived);
  next = tickPolicies(next);
  next = tickTimedEffects(next);

  // 4. Lời hứa ngân sách, liên minh & Tình trạng khẩn cấp
  next = evaluateBudgetPromises(next);
  const coalitionCheck = checkCoalitionStability(next);
  next = coalitionCheck.state;

  if (next.judiciary.emergencyActive) {
    next.judiciary.emergencyTurns += 1;
    if (next.judiciary.emergencyTurns > 2) {
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 3.5, 0, 100));
      next.hidden.undergroundPressure = round1(
        clamp(next.hidden.undergroundPressure + 2, 0, 100),
      );
    }
  }

  // 5. Drift 5 Bộ, 6 Nhóm lợi ích & Truyền thông
  next = applyMinistryAndMacroDrift(next, derived);
  next = applyMediaTick(next);

  // 6. Vùng miền, An ninh/Quốc phòng, Đối ngoại & Chỉ số cốt lõi
  next = updateRegions(next, derived);
  const milRes = tickMilitary(next, derived);
  next = milRes.state;
  next = tickPolice(next);
  const intelRes = tickIntelligence(next);
  next = intelRes.state;
  next = tickWar(next);

  next = tickRelations(next);
  next = tickSanctions(next);

  let reannexed = false;
  if (next.newborn) {
    const nbRes = tickMotherState(next);
    next = nbRes.state;
    reannexed = nbRes.reannexed;
  } else {
    next.diplomacy.recognitionLevel = recomputeRecognitionLevel(next);
  }

  next.core = refreshCoreStats(next.core, next.population, next.territory);

  // 7. Vốn chính trị (PC)
  const pcGain = round1(
    (BALANCE.PC_BASE_INCOME + next.macro.approval / BALANCE.PC_APPROVAL_DIVISOR) *
      derived.values.pcIncomeMult,
  );
  next.resources.politicalCapital = round1(
    clamp(next.resources.politicalCapital + pcGain, 0, BALANCE.MAX_POLITICAL_CAPITAL),
  );
  next.legislature.billsThisTurn = 0;

  // 8. Quyết toán Q4 & Bầu cử định kỳ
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

  let playerLostElection = false;
  if (next.calendar.turnsUntilElection !== null) {
    const remaining = next.calendar.turnsUntilElection - 1;
    if (remaining <= 0) {
      const electionOutcome = runElection(next);
      next = electionOutcome.state;
      playerLostElection = electionOutcome.playerLostElection;
    } else {
      next.calendar.turnsUntilElection = remaining;
    }
  }

  // 9. Kiểm tra Thắng / Thua trước khi sang lượt mới
  const outcome = checkOutcome(next, {
    coalitionCollapsed: coalitionCheck.collapsed,
    playerLostElection,
    coupTriggered: milRes.coupTriggered,
    deepStateCoup: intelRes.deepStateCoup,
    reannexed,
  });
  if (outcome) {
    next.outcome = outcome;
    next.status = outcome.kind;
  }

  // 10. Chuyển lịch, Khủng hoảng & Rút Thẻ Sự kiện cho Quý mới
  const nextCalendar = advanceCalendar(next.calendar);
  next.calendar = nextCalendar;
  // Giữ nguyên turnsUntilElection vừa được cập nhật ở bước 8 nếu vừa chạy bầu cử
  if (next.calendar.turnsUntilElection !== null && remainingWasReset(next, state)) {
    next.calendar.turnsUntilElection = 16;
  }

  if (!outcome) {
    next = tickActiveCrises(next);
    next = checkAndTriggerCrises(next);
    const { drawn, nextRngState } = drawTurnEvents(next, 2);
    next.events.hand = [...next.events.hand, ...drawn];
    next.rngState = nextRngState;
  }

  // 11. Ghi Snapshot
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

function remainingWasReset(next: GameState, prev: GameState): boolean {
  return (
    prev.calendar.turnsUntilElection !== null &&
    prev.calendar.turnsUntilElection <= 1 &&
    next.legislature.parliament.lastElectionTurn === prev.calendar.turn
  );
}
