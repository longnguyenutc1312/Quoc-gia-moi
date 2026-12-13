import type {
  CabinetState,
  GameState,
  Minister,
  MinistryId,
  NationSetup,
  Party,
} from '@/types';
import {
  DEFAULT_MINISTER_IDS,
  MINISTER_MAP,
  MINISTER_POOL,
  MINISTRY_MAP,
  toMinisterInstance,
} from '@/data';
import { clamp, round1 } from '@/engine/core/math';

const ALL_MINISTRIES: MinistryId[] = ['finance', 'interior', 'defense', 'justice', 'foreign'];

export function createDefaultCabinetState(
  setup: NationSetup,
  parties: Party[] = [],
): CabinetState {
  const juniorCoalitionParty =
    setup.regime === 'parliamentary'
      ? parties.find((p) => p.inGovernment && !p.isPlayer)
      : undefined;

  const ministers = {} as Record<MinistryId, Minister>;
  for (const mId of ALL_MINISTRIES) {
    const templateId = DEFAULT_MINISTER_IDS[mId];
    const tpl = MINISTER_MAP[templateId] ?? MINISTER_POOL.find((m) => m.ministry === mId)!;
    const partyId = mId === 'foreign' && juniorCoalitionParty ? juniorCoalitionParty.id : undefined;
    ministers[mId] = toMinisterInstance(tpl, partyId);
  }

  return {
    ministers,
    recentScapegoatPenaltyTurns: 0,
  };
}

export function ensureCabinetState(state: GameState): CabinetState {
  if (state.cabinet?.ministers) {
    const valid = ALL_MINISTRIES.every((m) => Boolean(state.cabinet?.ministers?.[m]));
    if (valid) return state.cabinet;
  }
  return createDefaultCabinetState(state.setup, state.legislature?.parliament?.parties ?? []);
}

export function getAvailableCandidates(state: GameState, ministry: MinistryId): Minister[] {
  const currentId = state.cabinet?.ministers?.[ministry]?.id;
  return MINISTER_POOL.filter((m) => m.ministry === ministry && m.id !== currentId).map((tpl) =>
    toMinisterInstance(tpl),
  );
}

function isCoalitionPartnerMinister(state: GameState, minister: Minister): boolean {
  if (state.setup.regime !== 'parliamentary' || !minister.partyId) return false;
  const party = state.legislature.parliament.parties.find((p) => p.id === minister.partyId);
  return Boolean(party && party.inGovernment && !party.isPlayer);
}

export interface CabinetActionResult {
  ok: boolean;
  error?: string;
  state: GameState;
  coalitionCollapsed?: boolean;
}

export function appointMinister(
  state: GameState,
  ministry: MinistryId,
  candidateId: string,
): CabinetActionResult {
  const tpl = MINISTER_MAP[candidateId];
  if (!tpl || tpl.ministry !== ministry) {
    return { ok: false, error: 'Ứng viên không hợp lệ cho Bộ ngành này.', state };
  }

  const next = structuredClone(state);
  next.cabinet = ensureCabinetState(next);
  const previous = next.cabinet.ministers[ministry];
  if (previous.id === candidateId) {
    return { ok: false, error: 'Nhân sự này đang đương nhiệm.', state };
  }

  const coalitionCollapsed = isCoalitionPartnerMinister(next, previous);
  next.cabinet.ministers[ministry] = toMinisterInstance(tpl);

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'cabinet' as const,
      text: coalitionCollapsed
        ? `Thay thế ${previous.name} (${MINISTRY_MAP[ministry].shortName}) làm đảng liên minh rút khỏi Chính phủ!`
        : `Bổ nhiệm ${tpl.name} giữ chức ${tpl.title} thay ${previous.name}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next, coalitionCollapsed };
}

export function dismissMinister(
  state: GameState,
  ministry: MinistryId,
  mode: 'normal' | 'scapegoat',
  replacementId?: string,
): CabinetActionResult {
  const next = structuredClone(state);
  next.cabinet = ensureCabinetState(next);
  const previous = next.cabinet.ministers[ministry];

  const coalitionCollapsed = isCoalitionPartnerMinister(next, previous);

  const candidates = MINISTER_POOL.filter((m) => m.ministry === ministry && m.id !== previous.id);
  const chosenTpl =
    (replacementId && candidates.find((c) => c.id === replacementId)) || candidates[0];
  if (!chosenTpl) {
    return { ok: false, error: 'Không tìm thấy nhân sự thay thế phù hợp.', state };
  }

  next.cabinet.ministers[ministry] = toMinisterInstance(chosenTpl);

  if (mode === 'scapegoat') {
    // Vật tế thần: giảm 50% nhiệt bê bối, hồi nhẹ lòng dân nhưng trừ -12 Loyalty toàn bộ 4 Bộ trưởng còn lại
    const scandalReduced = round1(next.hidden.scandalHeat * 0.5);
    next.hidden.scandalHeat = round1(Math.max(0, next.hidden.scandalHeat - scandalReduced));
    next.macro.approval = round1(clamp(next.macro.approval + 3, 0, 100));
    next.cabinet.recentScapegoatPenaltyTurns = 4;

    for (const mId of ALL_MINISTRIES) {
      if (mId === ministry) continue;
      const other = next.cabinet.ministers[mId];
      other.loyalty = round1(clamp(other.loyalty - 12, 0, 100));
    }

    next.log = [
      {
        turn: next.calendar.turn,
        category: 'cabinet' as const,
        text: `Sa thải Vật tế thần đối với ${previous.name}: hạ 50% nhiệt bê bối, nhưng 4 Bộ trưởng còn lại giảm -12 Trung thành. Bổ nhiệm ${chosenTpl.name}.`,
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'cabinet' as const,
        text: `Miễn nhiệm ${previous.name} khỏi ${MINISTRY_MAP[ministry].shortName} và bổ nhiệm ${chosenTpl.name}.`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { ok: true, state: next, coalitionCollapsed };
}
