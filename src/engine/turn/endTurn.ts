import type { GameState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { advanceCalendar, getQuarterLabel } from '@/engine/core/calendar';
import { clamp, round1 } from '@/engine/core/math';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { refreshCoreStats } from '@/engine/stats/coreStats';

/**
 * Pipeline endTurn tối giản cho Phase 1:
 * - Áp dụng drift từ DerivedModifiers (stabilityDrift, corruptionDrift, polarizationDrift)
 * - Tính thu nhập Vốn chính trị (PC)
 * - Cập nhật CoreStats, ghi TurnSnapshot vào history, tăng lịch Quý/Năm
 */
export function endTurn(state: GameState): GameState {
  const derived = computeDerivedModifiers(state.setup);

  const nextStability = round1(
    clamp(state.macro.stability + derived.values.stabilityDrift, 0, 100),
  );
  const nextCorruption = round1(
    clamp(state.macro.corruption + derived.values.corruptionDrift, 0, 100),
  );
  const nextPolarization = round1(
    clamp(state.macro.polarization + derived.values.polarizationDrift, 0, 100),
  );

  const pcGain = round1(
    (BALANCE.PC_BASE_INCOME + state.macro.approval / BALANCE.PC_APPROVAL_DIVISOR) *
      derived.values.pcIncomeMult,
  );
  const nextPc = round1(
    clamp(state.resources.politicalCapital + pcGain, 0, BALANCE.MAX_POLITICAL_CAPITAL),
  );

  const nextCore = refreshCoreStats(state.core, state.population, state.territory);
  const nextCalendar = advanceCalendar(state.calendar);

  const snapshot: TurnSnapshot = {
    turn: nextCalendar.turn,
    core: nextCore,
    stability: nextStability,
    approval: state.macro.approval,
    gdpGrowth: state.macro.gdpGrowth,
    inflation: state.macro.inflation,
    treasury: state.resources.treasury,
    corruption: nextCorruption,
  };

  const logEntry = {
    turn: nextCalendar.turn,
    category: 'policy' as const,
    text: `Bước sang ${getQuarterLabel(nextCalendar)} (Vốn chính trị +${pcGain}).`,
  };

  return {
    ...state,
    calendar: nextCalendar,
    resources: {
      ...state.resources,
      politicalCapital: nextPc,
    },
    core: nextCore,
    macro: {
      ...state.macro,
      stability: nextStability,
      corruption: nextCorruption,
      polarization: nextPolarization,
    },
    history: [...state.history, snapshot],
    log: [logEntry, ...state.log].slice(0, 50),
  };
}
