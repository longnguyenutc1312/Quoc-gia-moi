import type { GameState } from '@/types';
import { NATION_MAP } from '@/data/nations';
import { clamp, round1 } from '@/engine/core/math';
import { tickCitizenshipEffects } from './citizenship';
import { tickCurrencyEffects } from './currency';
import { evaluateRecognitionTier, recalculateMontevideo } from './montevideo';

export function runCheckbookDiplomacy(
  state: GameState,
  targetNationId: string,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Ngoại giao Séc chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  const rel = state.diplomacy.nations[targetNationId];
  if (!rel) {
    return { ok: false, error: 'Quốc gia mục tiêu không tồn tại.', state };
  }
  if (rel.recognition === 'deJure') {
    return { ok: false, error: 'Quốc gia này đã công nhận De jure.', state };
  }

  const pcCost = 5;
  const treasuryCost = 10;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }
  if (state.resources.treasury < treasuryCost) {
    return { ok: false, error: `Cần ${treasuryCost} tỷ cho gói viện trợ Ngoại giao Séc.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.resources.treasury = round1(next.resources.treasury - treasuryCost);

  const target = next.diplomacy.nations[targetNationId];
  target.relation = round1(clamp(target.relation + 18, -100, 100));
  if (target.recognition === 'unrecognized') {
    target.recognition = 'adHoc';
  } else if (target.recognition === 'adHoc') {
    target.recognition = 'deFacto';
    target.embassy = true;
    target.tradeOpen = true;
  } else if (target.recognition === 'deFacto' && !next.newborn!.hallsteinActive) {
    target.recognition = 'deJure';
    target.embassy = true;
    target.tradeOpen = true;
  }

  next.core.diplomacy = round1(clamp(next.core.diplomacy + 4, 0, 100));
  next = recalculateMontevideo(next);
  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  const nationName = NATION_MAP[targetNationId]?.shortName ?? targetNationId;
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Triển khai Ngoại giao Séc tới ${nationName}: nâng mức công nhận lên ${target.recognition}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function seekSuperpowerPatron(
  state: GameState,
  superpowerId: 'valeria' | 'korsakov',
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  const pcCost = 7;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để đàm phán bảo trợ.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.diplomacy.patron = superpowerId;

  const patronRel = next.diplomacy.nations[superpowerId];
  if (patronRel) {
    patronRel.relation = round1(clamp(patronRel.relation + 20, -100, 100));
    if (patronRel.recognition === 'unrecognized' || patronRel.recognition === 'adHoc') {
      patronRel.recognition = 'deFacto';
      patronRel.embassy = true;
      patronRel.tradeOpen = true;
    }
  }

  next.newborn!.motherHostility = round1(clamp(next.newborn!.motherHostility - 18, 0, 100));
  next.newborn!.clientStateRisk = round1(clamp(next.newborn!.clientStateRisk + 22, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy + 5, 0, 100));

  next = recalculateMontevideo(next);
  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  const nationName = NATION_MAP[superpowerId]?.shortName ?? superpowerId;
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Thiết lập bảo trợ chiến lược với ${nationName} (giảm nguy cơ tái chiếm, rủi ro chư hầu +22%).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function counterHallsteinCampaign(
  state: GameState,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  if (!state.newborn.hallsteinActive) {
    return { ok: false, error: 'Học thuyết Hallstein hiện không còn hiệu lực.', state };
  }
  const pcCost = 8;
  const treasuryCost = 8;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }
  if (state.resources.treasury < treasuryCost) {
    return { ok: false, error: `Cần ${treasuryCost} tỷ ngân khố.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.resources.treasury = round1(next.resources.treasury - treasuryCost);
  next.newborn!.motherHostility = round1(clamp(next.newborn!.motherHostility - 15, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy + 5, 0, 100));

  if (
    next.newborn!.motherHostility < 55 ||
    next.newborn!.softRecognitionOrgs.length >= 2 ||
    next.diplomacy.patron !== null
  ) {
    next.newborn!.hallsteinActive = false;
  }

  next = recalculateMontevideo(next);
  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: next.newborn!.hallsteinActive
        ? 'Chiến dịch phản công Học thuyết Hallstein làm suy yếu vòng vây của Austrava.'
        : 'Phá vỡ thành công Học thuyết Hallstein! Các quốc gia được tự do công nhận De jure.',
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickMotherState(state: GameState): { state: GameState; reannexed: boolean } {
  if (!state.newborn) return { state, reannexed: false };

  let next = tickCurrencyEffects(state);
  next = tickCitizenshipEffects(next);
  next = recalculateMontevideo(next);

  const nb = next.newborn!;
  // Nếu chưa đàm phán xong kế thừa, thù địch tăng nhẹ
  if (nb.succession.debtShareAccepted === null && next.calendar.turn > 3) {
    nb.motherHostility = round1(clamp(nb.motherHostility + 2, 0, 100));
  }

  // Nếu có Siêu cường bảo trợ, clientStateRisk tạo áp lực lên chủ quyền
  if (next.diplomacy.patron && nb.clientStateRisk >= 60) {
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit - 1.2, 0, 100));
  }

  // Tự động gỡ Hallstein nếu thù địch hạ thấp
  if (nb.hallsteinActive && nb.motherHostility < 45) {
    nb.hallsteinActive = false;
  }

  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  // Điều kiện bị Quốc gia cũ tái chiếm (reannexation)
  const militaryWeak = next.security.military.combatPower < 25;
  const controlCollapsed = nb.effectiveControl <= 22;
  const unprotectedTarget =
    nb.motherHostility >= 92 &&
    !next.diplomacy.patron &&
    next.diplomacy.organizations.un?.status !== 'member' &&
    next.security.military.combatPower < 40;

  const reannexed = (controlCollapsed && militaryWeak) || unprotectedTarget;

  return { state: next, reannexed };
}
