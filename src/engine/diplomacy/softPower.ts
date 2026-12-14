import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

export type SoftPowerProgram = 'hallyu' | 'coolJapan';
const PC_COST = 8;

/** Select a cultural diplomacy model; Hallyu requires an open creative ecosystem. */
export function setSoftPowerProgram(
  state: GameState,
  program: SoftPowerProgram | null,
): { ok: boolean; error?: string; state: GameState } {
  if (program === state.diplomacy.softPowerProgram) {
    return { ok: false, error: 'Chương trình quyền lực mềm này đã được chọn.', state };
  }
  if (program === 'hallyu' && state.media.censorship >= 40) {
    return { ok: false, error: 'Hallyu cần mức kiểm duyệt truyền thông dưới 40% để hệ sinh thái sáng tạo phát triển.', state };
  }
  if (program && state.resources.politicalCapital < PC_COST) {
    return { ok: false, error: `Cần ${PC_COST} Vốn chính trị để khởi động chương trình quyền lực mềm.`, state };
  }
  const next = structuredClone(state);
  if (program) next.resources.politicalCapital = round1(next.resources.politicalCapital - PC_COST);
  next.diplomacy.softPowerProgram = program;
  if (program === 'coolJapan') next.core.diplomacy = round1(clamp(next.core.diplomacy + 4, 0, 100));
  return { ok: true, state: next };
}

/** Quarterly cultural diplomacy yield and Cool Japan public-fund leakage. */
export function tickSoftPower(state: GameState): GameState {
  const program = state.diplomacy.softPowerProgram;
  if (!program) return state;
  const next = structuredClone(state);
  const revenue = Math.max(0, next.economy.annualRevenueBaseline);
  if (program === 'hallyu') {
    // Policy may have tightened after launch; culture-led influence stops under heavy censorship.
    if (next.media.censorship >= 40) return next;
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 1, 0, 100));
    next.resources.treasury = round1(next.resources.treasury + revenue * 0.005);
  } else {
    const upkeep = revenue * 0.004;
    const leakage = upkeep * (next.macro.corruption / 100);
    next.resources.treasury = round1(next.resources.treasury - upkeep - leakage);
  }
  return next;
}

/** Activate ACI against economic coercion; the least friendly superpower bears mild diplomatic friction. */
export function toggleAntiCoercionInstrument(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  if (state.diplomacy.antiCoercionInstrument) {
    const next = structuredClone(state);
    next.diplomacy.antiCoercionInstrument = false;
    return { ok: true, state: next };
  }
  const cost = 8;
  if (state.resources.politicalCapital < cost) return { ok: false, error: `Cần ${cost} Vốn chính trị để kích hoạt ACI.`, state };
  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - cost);
  next.diplomacy.antiCoercionInstrument = true;
  const pressureTarget = ['valeria', 'korsakov']
    .map((id) => next.diplomacy.nations[id])
    .filter(Boolean)
    .sort((a, b) => a.relation - b.relation)[0];
  if (pressureTarget) pressureTarget.relation = round1(clamp(pressureTarget.relation - 2, -100, 100));
  return { ok: true, state: next };
}
