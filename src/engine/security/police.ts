import type { GameState, PoliceState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

export function setPoliceModel(
  state: GameState,
  model: PoliceState['model'],
): { ok: boolean; error?: string; state: GameState } {
  if (state.security.police.model === model) {
    return { ok: false, error: 'Lực lượng Cảnh sát đang vận hành theo mô hình này.', state };
  }
  const pcCost = 7;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để cải tổ Cảnh sát.`, state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.security.police.model = model;

  if (model === 'ruleOfLaw') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 4, 0, 100));
  } else {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 5, 0, 100));
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'security' as const,
      text:
        model === 'ruleOfLaw'
          ? 'Chuyển đổi lực lượng sang mô hình Cảnh sát Pháp quyền & Cộng đồng.'
          : 'Kích hoạt cơ quan Cảnh sát mật & An ninh chính trị nội địa.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickPolice(state: GameState): GameState {
  const next = structuredClone(state);
  const { police } = next.security;
  const interiorPct = next.economy.budget.interior;

  if (interiorPct > 105) {
    police.strength = round1(clamp(police.strength + 1, 0, 100));
  } else if (interiorPct < 80) {
    police.strength = round1(clamp(police.strength - 1.5, 0, 100));
  }

  if (police.model === 'ruleOfLaw') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 0.5, 0, 100));
    next.hidden.undergroundPressure = round1(
      clamp(next.hidden.undergroundPressure - 1.2, 0, 100),
    );
  } else {
    // Cảnh sát mật tạo ảo giác ổn định bề nổi nhưng tích tụ áp suất ngầm (Information Trap)
    const pressureGain =
      1.8 +
      (100 - next.macro.approval) * 0.045 +
      (police.strength > 65 ? 1.2 : 0.4);
    next.hidden.undergroundPressure = round1(
      clamp(next.hidden.undergroundPressure + pressureGain, 0, 100),
    );
    next.macro.stability = round1(clamp(next.macro.stability + 0.7, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 0.7, 0, 100));
  }

  return next;
}
