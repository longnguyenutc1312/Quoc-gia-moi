import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

export function adjustIntelPower(
  state: GameState,
  delta: number,
): { ok: boolean; error?: string; state: GameState } {
  const pcCost = 5;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }
  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.security.intelligence.power = round1(
    clamp(next.security.intelligence.power + delta, 10, 100),
  );
  if (delta < 0) {
    next.security.intelligence.directorLoyalty = round1(
      clamp(next.security.intelligence.directorLoyalty - 6, 0, 100),
    );
  }
  return { ok: true, state: next };
}

export function replaceIntelDirector(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  const pcCost = 10;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để thay Giám đốc Tình báo.`, state };
  }
  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.security.intelligence.directorLoyalty = 78;
  next.security.intelligence.deepStateRisk = round1(
    clamp(next.security.intelligence.deepStateRisk - 28, 0, 100),
  );
  next.security.intelligence.power = round1(
    clamp(next.security.intelligence.power - 8, 15, 100),
  );
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'security' as const,
      text: 'Miễn nhiệm Giám đốc Tình báo cũ, kiềm chế nguy cơ Nhà nước ngầm.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickIntelligence(
  state: GameState,
): { state: GameState; deepStateCoup: boolean } {
  const next = structuredClone(state);
  const intel = next.security.intelligence;

  next.resources.intelAccuracy = round1(clamp(30 + intel.power * 0.65, 20, 98));

  if (intel.power > 65) {
    const drift = intel.directorLoyalty < 60 ? 3.5 : 1.5;
    intel.deepStateRisk = round1(clamp(intel.deepStateRisk + drift, 0, 100));
  } else {
    intel.deepStateRisk = round1(clamp(intel.deepStateRisk - 1.0, 0, 100));
  }

  const deepStateCoup = intel.deepStateRisk >= 90 && intel.directorLoyalty < 50;
  return { state: next, deepStateCoup };
}
