import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { getCoalitionSeats } from './coalition';

export function toggleStateOfEmergency(
  state: GameState,
  active: boolean,
): { state: GameState; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  if (active && !derived.capabilities.has('stateOfEmergency')) {
    return { state, error: 'Cấu hình Hiến pháp hiện tại không hỗ trợ Tình trạng khẩn cấp.' };
  }
  if (state.judiciary.emergencyActive === active) {
    return { state };
  }

  const next = structuredClone(state);
  next.judiciary.emergencyActive = active;

  if (active) {
    const pcCost = 10;
    if (next.resources.politicalCapital < pcCost) {
      return { state, error: `Cần ${pcCost} Vốn chính trị để ban bố Tình trạng khẩn cấp.` };
    }
    next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 10, 0, 100));
    next.macro.stability = round1(clamp(next.macro.stability + 6, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: 'Ban bố Tình trạng khẩn cấp: Tạm đình chỉ giám sát của Tòa án Hiến pháp (Pháp quyền -10).',
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    next.judiciary.emergencyTurns = 0;
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 5, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: 'Dỡ bỏ Tình trạng khẩn cấp, khôi phục thẩm quyền giám sát của Tòa án.',
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { state: next };
}

export type AmendmentKind = 'removeTermLimit' | 'strengthenExecutive' | 'judicialReform';

export function amendConstitution(
  state: GameState,
  kind: AmendmentKind,
): { state: GameState; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  const pcCost = 25;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để sửa đổi Hiến pháp.` };
  }

  const requiredSeats = Math.min(
    90,
    Math.round(67 + derived.values.amendmentDifficulty * 8),
  );
  const coalitionSeats = getCoalitionSeats(state);
  if (state.setup.electoralSystem !== 'none' && coalitionSeats < requiredSeats) {
    return {
      state,
      error: `Sửa Hiến pháp cần đa số đặc biệt ${requiredSeats} ghế (liên minh hiện có ${coalitionSeats} ghế).`,
    };
  }

  if (kind === 'removeTermLimit' && state.legislature.termLimitRemoved) {
    return { state, error: 'Giới hạn nhiệm kỳ đã được bãi bỏ trước đó.' };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);

  if (kind === 'removeTermLimit') {
    next.legislature.termLimit = null;
    next.legislature.termLimitRemoved = true;
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 15, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 10, 0, 100));
    next.macro.polarization = round1(clamp(next.macro.polarization + 15, 0, 100));
    next.factions.international.approval = round1(
      clamp(next.factions.international.approval - 12, 0, 100),
    );
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: 'Tu chính Hiến pháp: Bãi bỏ giới hạn nhiệm kỳ Nguyên thủ (Pháp quyền -15, Phân cực +15).',
      },
      ...next.log,
    ].slice(0, 50);
  } else if (kind === 'strengthenExecutive') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 8, 0, 100));
    next.macro.stability = round1(clamp(next.macro.stability + 5, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: 'Tu chính Hiến pháp: Mở rộng quyền hạn hành pháp trong tình huống khẩn cấp.',
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 10, 0, 100));
    next.judiciary.courtIndependence = round1(clamp(next.judiciary.courtIndependence + 12, 0, 100));
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + 6, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: 'Tu chính Hiến pháp: Củng cố tính độc lập Tòa án và bảo vệ quyền tài sản (Pháp quyền +10).',
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { state: next };
}
