import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

/** Toggle quarterly cyber posture investment. */
export function toggleCyberDefense(state: GameState): { ok: boolean; error?: string; state: GameState } {
  const enabled = state.security.cyberDefense ?? false;
  if (!enabled && state.resources.politicalCapital < 5) {
    return { ok: false, error: 'Cần 5 Vốn chính trị để triển khai phòng thủ mạng.', state };
  }
  const next = structuredClone(state);
  if (!enabled) next.resources.politicalCapital = round1(next.resources.politicalCapital - 5);
  next.security.cyberDefense = !enabled;
  return { ok: true, state: next };
}

/** Quarterly upkeep and resilience growth while the cyber defense program is active. */
export function tickCyberDefense(state: GameState): GameState {
  if (!state.security.cyberDefense) return state;
  const next = structuredClone(state);
  next.resources.treasury = round1(next.resources.treasury - Math.max(0, next.economy.annualRevenueBaseline) * 0.0025);
  next.security.cyberResilience = round1(clamp((next.security.cyberResilience ?? 0) + 1, 0, 100));
  next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy + 1, 0, 100));
  return next;
}

/** Apply a cyber-event magnitude reduction only when defense is active. */
export function mitigateCyberImpact(state: GameState, impact: number): number {
  return round1(impact * (state.security.cyberDefense ? 0.75 : 1));
}
