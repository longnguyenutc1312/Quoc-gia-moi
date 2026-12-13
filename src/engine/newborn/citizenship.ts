import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { evaluateRecognitionTier, recalculateMontevideo } from './montevideo';

export function chooseCitizenshipPolicy(
  state: GameState,
  policy: 'zeroOption' | 'screening',
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chính sách này chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  if (state.newborn.citizenship === policy) {
    return { ok: false, error: 'Đang áp dụng chính sách quốc tịch này.', state };
  }
  const pcCost = 5;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để ban hành Luật Quốc tịch.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.newborn!.citizenship = policy;

  if (policy === 'zeroOption') {
    const naturalized = Math.round(next.population.stateless.size * 0.8);
    next.population.stateless.size = Math.max(50, next.population.stateless.size - naturalized);
    next.population.citizens.size += naturalized;
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 8, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 5, 0, 100));
    next.hidden.undergroundPressure = round1(clamp(next.hidden.undergroundPressure + 7, 0, 100));
  } else {
    const excluded = Math.round(next.population.citizens.size * 0.04);
    next.population.citizens.size = Math.max(1000, next.population.citizens.size - excluded);
    next.population.stateless.size += excluded;
    next.population.stateless.satisfaction = round1(
      clamp(next.population.stateless.satisfaction - 15, 0, 100),
    );
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + 6, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 6, 0, 100));
    next.newborn!.motherHostility = round1(clamp(next.newborn!.motherHostility + 10, 0, 100));
  }

  next = recalculateMontevideo(next);
  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'policy' as const,
      text:
        policy === 'zeroOption'
          ? 'Ban hành Luật Quốc tịch Zero Option: cấp quốc tịch toàn dân, ghi nhận điểm nhân quyền quốc tế.'
          : 'Ban hành Luật Quốc tịch Sàng lọc: củng cố nội bộ nhưng gia tăng người không quốc tịch.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickCitizenshipEffects(state: GameState): GameState {
  if (!state.newborn) return state;
  const next = structuredClone(state);
  const nb = next.newborn!;

  if (nb.citizenship === 'zeroOption' && nb.motherHostility >= 65) {
    // Rủi ro Cột thứ năm
    next.hidden.undergroundPressure = round1(clamp(next.hidden.undergroundPressure + 1.2, 0, 100));
  } else if (nb.citizenship === 'screening') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 0.5, 0, 100));
  }

  return next;
}
