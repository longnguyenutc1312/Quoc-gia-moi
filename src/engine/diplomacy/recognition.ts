import type { GameState, RecognitionLevel } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

const LEVEL_ORDER: Record<RecognitionLevel, number> = {
  unrecognized: 0,
  adHoc: 1,
  deFacto: 2,
  deJure: 3,
};

export function recomputeRecognitionLevel(state: GameState): RecognitionLevel {
  const nations = Object.values(state.diplomacy.nations);
  const deJureCount = nations.filter((n) => n.recognition === 'deJure').length;
  const deFactoOrHigher = nations.filter(
    (n) => LEVEL_ORDER[n.recognition] >= LEVEL_ORDER.deFacto,
  ).length;
  const unMember = state.diplomacy.organizations.un?.status === 'member';

  if (unMember || (deJureCount >= 3 && state.core.diplomacy >= 55)) {
    return 'deJure';
  }
  if (deFactoOrHigher >= 3 || deJureCount >= 1) {
    return 'deFacto';
  }
  if (nations.some((n) => LEVEL_ORDER[n.recognition] >= LEVEL_ORDER.adHoc)) {
    return 'adHoc';
  }
  return 'unrecognized';
}

export function requestRecognition(
  state: GameState,
  nationId: string,
): { ok: boolean; error?: string; state: GameState } {
  const rel = state.diplomacy.nations[nationId];
  if (!rel) return { ok: false, error: 'Quốc gia không tồn tại.', state };
  if (rel.recognition === 'deJure') {
    return { ok: false, error: 'Quốc gia này đã công nhận De jure.', state };
  }

  const pcCost = 8;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để vận động công nhận.`, state };
  }
  if (rel.relation < 20) {
    return { ok: false, error: 'Cần quan hệ song phương ≥ 20 để đề nghị nâng cấp công nhận.', state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const target = next.diplomacy.nations[nationId];

  const order: RecognitionLevel[] = ['unrecognized', 'adHoc', 'deFacto', 'deJure'];
  const idx = order.indexOf(target.recognition);
  target.recognition = order[Math.min(order.length - 1, idx + 1)];
  target.embassy = target.recognition === 'deFacto' || target.recognition === 'deJure';

  next.core.diplomacy = round1(clamp(next.core.diplomacy + 4, 0, 100));
  next.diplomacy.recognitionLevel = recomputeRecognitionLevel(next);

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Nâng cấp mức công nhận từ ${nationId} lên ${target.recognition}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
