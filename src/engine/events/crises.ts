import type { GameState } from '@/types';
import { CRISES } from '@/data';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { startBorderWar } from '@/engine/security/war';

function isCrisisEligible(state: GameState, crisisId: string): boolean {
  if (state.events.activeCrises.some((c) => c.crisisId === crisisId)) return false;
  if (state.events.hand.some((h) => h.eventId === crisisId)) return false;
  if ((state.events.cooldowns[crisisId] ?? 0) > 0) return false;
  const meta = CRISES.find((c) => c.id === crisisId);
  if (meta?.once && state.events.resolvedLog.some((r) => r.eventId === crisisId)) {
    return false;
  }
  return true;
}

export function checkAndTriggerCrises(state: GameState): GameState {
  let next = structuredClone(state);

  const triggers: { id: string; condition: boolean; targetRegionId?: string; targetNationId?: string }[] = [];

  // 1. Đại dịch X (từ năm 2 trở đi)
  if (next.calendar.year >= 2 && isCrisisEligible(next, 'crisis_pandemic')) {
    const highRisk =
      next.core.diplomacy >= 60 && next.economy.budget.interior < 95;
    const { value, nextState } = nextFloat(next.rngState);
    next.rngState = nextState;
    if (value < (highRisk ? 0.35 : 0.08)) {
      triggers.push({ id: 'crisis_pandemic', condition: true });
    }
  }

  // 2. Sụp đổ Tài chính & Lạm phát
  const debtToGdp = next.macro.gdp > 0 ? next.macro.publicDebt / next.macro.gdp : 0;
  if (
    isCrisisEligible(next, 'crisis_financial_meltdown') &&
    (debtToGdp > 1.0 || next.economy.highInflationStreak >= 2)
  ) {
    triggers.push({ id: 'crisis_financial_meltdown', condition: true });
  }

  // 3. Phong trào Ly khai Vùng miền
  const rebelliousRegion = Object.values(next.regions).find(
    (r) => r.hasIdentity && r.discontent > 75 && r.control > 0,
  );
  if (isCrisisEligible(next, 'crisis_regional_secession') && rebelliousRegion) {
    triggers.push({
      id: 'crisis_regional_secession',
      condition: true,
      targetRegionId: rebelliousRegion.id,
    });
  }

  // 4. Xung đột Biên giới
  const hostileNeighbor = Object.values(next.diplomacy.nations).find(
    (n) => n.tension >= 75 || n.relation <= -50,
  );
  if (
    isCrisisEligible(next, 'crisis_border_war') &&
    !next.security.war &&
    hostileNeighbor
  ) {
    triggers.push({
      id: 'crisis_border_war',
      condition: true,
      targetNationId: hostileNeighbor.id,
    });
  }

  // 5. Hồ sơ Mật Bị Rò rỉ
  if (
    isCrisisEligible(next, 'crisis_leaked_dossier') &&
    (next.hidden.scandalHeat >= 55 ||
      (next.macro.corruption >= 55 && next.media.model !== 'stateCensorship'))
  ) {
    triggers.push({ id: 'crisis_leaked_dossier', condition: true });
  }

  for (const t of triggers) {
    if (!t.condition) continue;
    next.events.activeCrises.push({
      crisisId: t.id,
      startedTurn: next.calendar.turn,
      stage: 1,
      turnsActive: 0,
    });
    next.events.hand.unshift({
      eventId: t.id,
      drawnTurn: next.calendar.turn,
      targetRegionId: t.targetRegionId,
      targetNationId: t.targetNationId,
      stage: 1,
    });

    // Tác động hệ thống ngay khi bùng phát khủng hoảng
    if (t.id === 'crisis_pandemic') {
      if (next.setup.stateStructure === 'federal' || next.setup.stateStructure === 'confederation') {
        next.macro.stability = round1(clamp(next.macro.stability - 4, 0, 100));
      }
      if (next.media.model === 'stateCensorship') {
        next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat + 10, 0, 100));
      }
    } else if (t.id === 'crisis_financial_meltdown') {
      if (next.policies.enacted.fin_central_bank_indep?.active) {
        next.macro.inflation = round1(clamp(next.macro.inflation - 2.0, -5, 100));
        next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.6, -10, 15));
      }
    } else if (t.id === 'crisis_regional_secession' && next.security.police.model === 'secretPolice') {
      next.hidden.undergroundPressure = round1(
        clamp(next.hidden.undergroundPressure + 8, 0, 100),
      );
    } else if (t.id === 'crisis_border_war') {
      next = startBorderWar(next, t.targetNationId ?? 'maravia');
    }

    next.log = [
      {
        turn: next.calendar.turn,
        category: 'event' as const,
        text: `CẢNH BÁO KHỦNG HOẢNG: Sự kiện "${CRISES.find((c) => c.id === t.id)?.title ?? t.id}" vừa bùng phát!`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  return next;
}

export function tickActiveCrises(state: GameState): GameState {
  if (state.events.activeCrises.length === 0) return state;

  const next = structuredClone(state);
  for (const crisis of next.events.activeCrises) {
    crisis.turnsActive += 1;
    // Nếu để khủng hoảng treo quá 1 lượt không xử lý sẽ mất ổn định mỗi Quý
    if (crisis.turnsActive >= 2) {
      next.macro.stability = round1(clamp(next.macro.stability - 3.5, 0, 100));
      next.macro.approval = round1(clamp(next.macro.approval - 3.0, 0, 100));
    }
  }
  return next;
}
