import type { GameState } from '@/types';
import { NEWBORN_SCENARIO_MAP } from '@/data/scenarios';
import { clamp, round1 } from '@/engine/core/math';
import { evaluateRecognitionTier, recalculateMontevideo } from './montevideo';

export interface SuccessionTreatyMeta {
  id: 'fta_regional' | 'aviation_icao' | 'tax_double';
  name: string;
  pcCost: number;
  treasuryCost: number;
  description: string;
}

export const SUCCESSION_TREATIES: SuccessionTreatyMeta[] = [
  {
    id: 'fta_regional',
    name: 'Hiệp định Thương mại Tự do Khu vực (FTA)',
    pcCost: 5,
    treasuryCost: 4,
    description: 'Khôi phục ưu đãi thuế quan xuất khẩu sau khi FTA cũ hết hiệu lực.',
  },
  {
    id: 'aviation_icao',
    name: 'Hiệp định Hàng không & Không phận (ICAO)',
    pcCost: 4,
    treasuryCost: 5,
    description: 'Mở lại đường bay dân dụng quốc tế và công nhận mã sân bay.',
  },
  {
    id: 'tax_double',
    name: 'Hiệp định Tránh Đánh thuế Hai lần',
    pcCost: 4,
    treasuryCost: 3,
    description: 'Thu hút FDI chính ngạch và gỡ rào cản chuyển lợi nhuận hợp pháp.',
  },
];

export const SUCCESSION_TREATY_MAP = Object.fromEntries(
  SUCCESSION_TREATIES.map((t) => [t.id, t]),
) as Record<SuccessionTreatyMeta['id'], SuccessionTreatyMeta>;

/**
 * Đàm phán Kế thừa quốc gia (Công ước Viên 1978-1983) với Quốc gia cũ Austrava.
 * - debtSharePct: tỷ lệ % nợ công Austrava chấp nhận gánh (0..60).
 * - honorBorderTreaty: bắt buộc kế thừa hiệp ước biên giới hay từ chối.
 */
export function negotiateSuccession(
  state: GameState,
  debtSharePct: number,
  honorBorderTreaty: boolean,
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chức năng chỉ dành cho chế độ Quốc gia mới nổi.', state };
  }
  const pcCost = 5;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị để mở bàn đàm phán Kế thừa.`, state };
  }

  const clampedShare = clamp(Math.round(debtSharePct), 0, 60);
  const sc = NEWBORN_SCENARIO_MAP[state.newborn.scenario];
  const debtAdded = round1((sc.austravaDebtTotal * clampedShare) / 100);

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  const nb = next.newborn!;

  const prevAccepted = nb.succession.debtShareAccepted ?? 0;
  const prevDebtAdded = round1((sc.austravaDebtTotal * prevAccepted) / 100);
  next.macro.publicDebt = round1(Math.max(0, next.macro.publicDebt - prevDebtAdded + debtAdded));

  nb.succession.debtShareAccepted = clampedShare;
  nb.succession.borderTreatyHonored = honorBorderTreaty;

  if (clampedShare >= 25) {
    const embassies = clampedShare >= 40 ? 6 : 4;
    const assets = round1(clampedShare * 0.6);
    nb.succession.embassiesRecovered = embassies;
    nb.succession.assetsReceived = assets;
    next.resources.treasury = round1(next.resources.treasury + assets * 0.25);
    nb.motherHostility = round1(clamp(nb.motherHostility - 16, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 6, 0, 100));
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + 0.4, -10, 15));
  } else {
    nb.succession.embassiesRecovered = 0;
    nb.succession.assetsReceived = 0;
    nb.motherHostility = round1(clamp(nb.motherHostility + 15, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 5, 0, 100));
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth - 0.5, -10, 15));
  }

  if (honorBorderTreaty) {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 4, 0, 100));
  } else {
    nb.motherHostility = round1(clamp(nb.motherHostility + 20, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 8, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 5, 0, 100));
  }

  next = recalculateMontevideo(next);
  next.diplomacy.recognitionLevel = evaluateRecognitionTier(next);

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Đàm phán Kế thừa quốc gia: gánh ${clampedShare}% nợ Austrava (+${debtAdded} tỷ nợ), thu hồi ${nb.succession.embassiesRecovered} đại sứ quán.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function renegotiateTreaty(
  state: GameState,
  treatyId: SuccessionTreatyMeta['id'],
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chức năng chỉ dành cho chế độ Quốc gia mới nổi.', state };
  }
  const meta = SUCCESSION_TREATY_MAP[treatyId];
  if (!meta) {
    return { ok: false, error: 'Hiệp ước không hợp lệ.', state };
  }
  if (state.newborn.succession.treatiesRenegotiated.includes(treatyId)) {
    return { ok: false, error: `Đã ký lại ${meta.name}.`, state };
  }
  if (state.diplomacy.recognitionLevel === 'unrecognized') {
    return {
      ok: false,
      error: 'Cần đạt tối thiểu công nhận Ad hoc để ký lại điều ước quốc tế.',
      state,
    };
  }
  if (state.resources.politicalCapital < meta.pcCost) {
    return { ok: false, error: `Cần ${meta.pcCost} Vốn chính trị.`, state };
  }
  if (state.resources.treasury < meta.treasuryCost) {
    return { ok: false, error: `Cần ${meta.treasuryCost} tỷ ngân khố.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - meta.pcCost);
  next.resources.treasury = round1(next.resources.treasury - meta.treasuryCost);
  next.newborn!.succession.treatiesRenegotiated = [
    ...next.newborn!.succession.treatiesRenegotiated,
    treatyId,
  ];

  if (treatyId === 'fta_regional') {
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + 0.6, -10, 15));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 3, 0, 100));
  } else if (treatyId === 'aviation_icao') {
    next.territory.airspace = round1(clamp(next.territory.airspace + 8, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 4, 0, 100));
  } else if (treatyId === 'tax_double') {
    next.macro.investmentSafety = round1(clamp(next.macro.investmentSafety + 8, 0, 100));
  }

  next = recalculateMontevideo(next);
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Ký lại thành công ${meta.name}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
