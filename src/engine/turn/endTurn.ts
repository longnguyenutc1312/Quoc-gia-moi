import type { GameState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { applyBureaucracyTick } from '@/engine/bureaucracy';
import { advanceCalendar, getQuarterLabel } from '@/engine/core/calendar';
import { clamp, round1, round2 } from '@/engine/core/math';
import { calculateBudgetSummary } from '@/engine/economy/budget';
import { applyFiscalResolution } from '@/engine/economy/debt';
import { tickDemographics } from '@/engine/economy/demographics';
import { computeNextGdp } from '@/engine/economy/gdp';
import { tickIndustrial } from '@/engine/economy/industrial';
import { tickInfrastructure } from '@/engine/economy/infrastructure';
import { computeNextInflation } from '@/engine/economy/inflation';
import { tickMacroExtended } from '@/engine/economy/macroExtended';
import { tickResourcesClimate } from '@/engine/economy/resourcesClimate';
import { recomputeRecognitionLevel } from '@/engine/diplomacy/recognition';
import { tickRelations } from '@/engine/diplomacy/relations';
import { tickSanctions } from '@/engine/diplomacy/sanctions';
import { tickSoftPower } from '@/engine/diplomacy/softPower';
import { tickDoctrine } from '@/engine/diplomacy/doctrines';
import { tickActiveTreaties } from '@/engine/diplomacy/summits';
import { checkAndTriggerCrises, tickActiveCrises } from '@/engine/events/crises';
import { deliverScheduledEvents, drawTurnEvents } from '@/engine/events/deck';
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
import { tickCyberDefense } from '@/engine/security/cyberDefense';
import { tickWar } from '@/engine/security/war';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { tickCabinet } from '@/engine/cabinet/cabinetAi';
import { endExileTurn } from '@/engine/exile/exileTurn';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';
import { applyMinistryAndMacroDrift } from '@/engine/stats/drift';
import { tickMotherState } from '@/engine/newborn/motherState';
import { tickGlobalOrder } from '@/engine/world/globalOrder';
import { checkOutcome } from '@/engine/victory';
import { tickRegimeTransition } from '@/engine/legislature/regimeTransition';
import { tickAdvisor } from '@/engine/advisor/advisorEngine';
import { ensureWarfareState, tickWarfare } from '@/engine/warfare/warfareEngine';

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
  // Preview callers may pass a frozen state; the turn pipeline owns its working copy.
  state = structuredClone(state);
  ensureWarfareState(state);
  if (state.outcome) return state;
  if (state.status === 'exile' && state.exile?.active) {
    return endExileTurn(state);
  }

  const derived = computeDerivedModifiers(state.setup);

  const prevGdp = state.macro.gdp;
  const prevGdpPpp = state.macro.gdpPpp ?? round1(prevGdp * 1.15);

  // 1. Tài khóa: Thuế (Laffer) & Chi 5 Bộ + Chương trình Phase 6 (không tính trùng)
  const budgetSummary = calculateBudgetSummary(state, derived);
  let next = applyFiscalResolution(
    state,
    budgetSummary.report,
    budgetSummary.totalRevenue,
  );

  // 1b. Tài nguyên & Khí hậu, Nhân khẩu học, Chiến lược Công nghiệp
  const rcRes = tickResourcesClimate(next);
  next = rcRes.state;
  if (rcRes.resRevenue > 0 || rcRes.cbamPenalty > 0) {
    const netResCash = round1(rcRes.resRevenue - rcRes.cbamPenalty);
    if (netResCash >= 0 && next.resources.treasury <= 0 && next.macro.publicDebt > 0) {
      // Nếu vừa phải vay nợ bù thâm hụt, nguồn thu tài nguyên ưu tiên giảm nợ thay vì tạo tiền mặt ảo
      const debtOffset = Math.min(next.macro.publicDebt, netResCash);
      next.macro.publicDebt = round1(next.macro.publicDebt - debtOffset);
      const leftover = round1(netResCash - debtOffset);
      if (leftover > 0) {
        next.resources.treasury = round1(next.resources.treasury + leftover);
      }
    } else {
      next.resources.treasury = round1(Math.max(0, next.resources.treasury + netResCash));
    }
    if (next.economy.lastReport) {
      next.economy.lastReport.resourceRevenue = rcRes.resRevenue;
      next.economy.lastReport.cbamPenalty = rcRes.cbamPenalty;
    }
  }

  const demoRes = tickDemographics(next);
  next = demoRes.state;

  const indRes = tickIndustrial(next, rcRes.dutchDiseaseTechPenalty);
  next = indRes.state;

  const infraRes = tickInfrastructure(next);
  next = infraRes.state;

  // 2. Lạm phát, GDP & Vĩ mô mở rộng (PPP, Phillips/Okun, Gini, Đình lạm)
  const infRes = computeNextInflation(next);
  next.macro.inflation = round2(clamp(infRes.inflation + infraRes.inflationDelta, -5, 150));
  next.economy.highInflationStreak = infRes.highInflationStreak;

  const extraGrowthPct =
    indRes.gdpGrowthBonus +
    demoRes.gdpGrowthDelta +
    rcRes.energyGdpPenalty +
    infraRes.gdpGrowthBonus;
  const gdpRes = computeNextGdp(next, budgetSummary.taxResult, derived, extraGrowthPct);
  next.macro.gdp = gdpRes.gdp;
  next.macro.gdpGrowth = gdpRes.gdpGrowth;
  next.macro.gdpIndex = gdpRes.gdpIndex;

  const macroExtRes = tickMacroExtended(next, prevGdp, prevGdpPpp);
  next = macroExtRes.state;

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

  // 5. Drift 5 Bộ, Nội các AI, 6 Nhóm lợi ích & Truyền thông
  next = applyMinistryAndMacroDrift(next, derived);
  const cabinetRes = tickCabinet(next);
  next = cabinetRes.state;
  next = applyMediaTick(next);
  next = tickRegimeTransition(next);
  next = tickAdvisor(next);

  // 6. Vùng miền, An ninh/Quốc phòng, Đối ngoại & Chỉ số cốt lõi
  next = updateRegions(next, derived);
  const milRes = tickMilitary(next, derived);
  next = milRes.state;
  next = tickPolice(next);
  const intelRes = tickIntelligence(next);
  next = intelRes.state;
  next = tickWar(next);
  next = tickWarfare(next);

  next = tickRelations(next);
  next = tickSanctions(next);
  next = tickSoftPower(next);
  next = tickDoctrine(next);
  next = tickActiveTreaties(next);
  next = tickCyberDefense(next);
  next = tickGlobalOrder(next);

  if (next.asymmetricScenario === 'sinkingArchipelago') {
    const climateFactor = (next.resourcesClimate?.climateRisk ?? 75) / 100;
    next.territory.land = round1(clamp(next.territory.land - 1.1 * climateFactor, 0, 100));
  }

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
    coupTriggered: milRes.coupTriggered ?? cabinetRes.coupTriggered,
    deepStateCoup: intelRes.deepStateCoup,
    reannexed,
    cabinetNoConfidence: cabinetRes.noConfidenceTriggered,
  });
  if (outcome) {
    next.outcome = outcome;
    next.status = outcome.kind;
    next.legacy = buildLegacyRecord(next);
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
    next = deliverScheduledEvents(next);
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
    gdp: next.macro.gdp,
    gdpPpp: next.macro.gdpPpp,
    unemployment: next.macro.unemployment,
    gini: next.macro.gini,
    fdiStock: next.industrial?.fdiStock,
    coreTech: next.industrial?.coreTech,
    unicorns: next.industrial?.unicorns,
    young: next.demographics?.young,
    working: next.demographics?.working,
    elderly: next.demographics?.elderly,
    greenRatio: next.resourcesClimate?.greenRatio,
    climateRisk: next.resourcesClimate?.climateRisk,
    energySupply: next.resourcesClimate?.energySupply,
    energyDemand: next.resourcesClimate?.energyDemand,
    resStock: next.resourcesClimate?.resStock,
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
