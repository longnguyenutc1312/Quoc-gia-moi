import type { GameState, RecognitionLevel } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { recomputeRecognitionLevel } from '@/engine/diplomacy/recognition';

export interface SoftRecognitionOrg {
  id: 'fifa' | 'ioc' | 'upu' | 'icann';
  name: string;
  acronym: string;
  pcCost: number;
  treasuryCost: number;
  minEffectiveControl: number;
  diplomacyGain: number;
  nationalSpiritGain: number;
  description: string;
}

export const SOFT_RECOGNITION_ORGS: SoftRecognitionOrg[] = [
  {
    id: 'upu',
    name: 'Liên minh Bưu chính Thế giới',
    acronym: 'UPU',
    pcCost: 4,
    treasuryCost: 3,
    minEffectiveControl: 55,
    diplomacyGain: 4,
    nationalSpiritGain: 3,
    description: 'Mở thông thư tín và vận chuyển bưu kiện quốc tế chính ngạch.',
  },
  {
    id: 'icann',
    name: 'Cấp mã Tên miền Quốc gia (.xx)',
    acronym: 'ICANN .xx',
    pcCost: 4,
    treasuryCost: 4,
    minEffectiveControl: 60,
    diplomacyGain: 4,
    nationalSpiritGain: 4,
    description: 'Xác lập danh tính số và hạ tầng Internet độc lập trên toàn cầu.',
  },
  {
    id: 'fifa',
    name: 'Liên đoàn Bóng đá Thế giới',
    acronym: 'FIFA',
    pcCost: 6,
    treasuryCost: 6,
    minEffectiveControl: 65,
    diplomacyGain: 6,
    nationalSpiritGain: 8,
    description: 'Đội tuyển quốc gia được thi đấu quốc tế, tạo sức ép công nhận mềm.',
  },
  {
    id: 'ioc',
    name: 'Ủy ban Olympic Quốc tế',
    acronym: 'IOC',
    pcCost: 6,
    treasuryCost: 6,
    minEffectiveControl: 68,
    diplomacyGain: 6,
    nationalSpiritGain: 7,
    description: 'Quốc kỳ được kéo lên tại Thế vận hội, nâng vị thế ngoại giao.',
  },
];

export const SOFT_ORG_MAP = Object.fromEntries(
  SOFT_RECOGNITION_ORGS.map((o) => [o.id, o]),
) as Record<SoftRecognitionOrg['id'], SoftRecognitionOrg>;

export function recalculateMontevideo(state: GameState): GameState {
  if (!state.newborn) return state;

  const next = structuredClone(state);
  const nb = next.newborn!;

  const regionList = Object.values(next.regions);
  const avgRegionControl =
    regionList.length > 0
      ? regionList.reduce((sum, r) => sum + r.control, 0) / regionList.length
      : next.territory.land;
  const avgInsurgency =
    regionList.length > 0
      ? regionList.reduce((sum, r) => sum + r.insurgency, 0) / regionList.length
      : 0;

  const effectiveControl = round1(
    clamp(
      avgRegionControl * 0.65 +
        next.territory.land * 0.25 +
        next.security.police.strength * 0.12 -
        avgInsurgency * 0.35,
      0,
      100,
    ),
  );

  const populationPillar = round1(
    clamp(
      next.core.population * 0.75 +
        (nb.citizenship === 'zeroOption' ? 12 : nb.citizenship === 'screening' ? 5 : 0),
      0,
      100,
    ),
  );

  const territoryPillar = round1(
    clamp(next.territory.land * 0.6 + next.territory.waters * 0.2 + next.territory.airspace * 0.2, 0, 100),
  );

  const governmentPillar = round1(
    clamp(
      effectiveControl * 0.55 +
        next.macro.stability * 0.25 +
        next.bureaucracy.efficiency * 0.2,
      0,
      100,
    ),
  );

  const softBonus = nb.softRecognitionOrgs.length * 4;
  const capacityPillar = round1(
    clamp(
      next.core.diplomacy * 0.7 +
        softBonus +
        (nb.succession.embassiesRecovered > 0 ? 5 : 0) -
        (nb.hallsteinActive ? 10 : 0),
      0,
      100,
    ),
  );

  nb.effectiveControl = effectiveControl;
  nb.montevideo = {
    population: populationPillar,
    territory: territoryPillar,
    government: governmentPillar,
    capacity: capacityPillar,
  };

  return next;
}

export function evaluateRecognitionTier(state: GameState): RecognitionLevel {
  if (!state.newborn) return state.diplomacy.recognitionLevel;
  const nb = state.newborn;

  if (state.diplomacy.organizations.un?.status === 'member') {
    return 'deJure';
  }

  const deJureCount = Object.values(state.diplomacy.nations).filter(
    (n) => n.recognition === 'deJure',
  ).length;
  const deFactoOrHigherCount = Object.values(state.diplomacy.nations).filter(
    (n) => n.recognition === 'deFacto' || n.recognition === 'deJure',
  ).length;
  const adHocOrHigherCount = Object.values(state.diplomacy.nations).filter(
    (n) => n.recognition !== 'unrecognized',
  ).length;

  const avgMontevideo =
    (nb.montevideo.population +
      nb.montevideo.territory +
      nb.montevideo.government +
      nb.montevideo.capacity) /
    4;

  if (
    deJureCount >= 3 &&
    avgMontevideo >= 72 &&
    nb.effectiveControl >= 75 &&
    !nb.hallsteinActive
  ) {
    return 'deJure';
  }

  if (
    deFactoOrHigherCount >= 2 ||
    (avgMontevideo >= 58 && nb.effectiveControl >= 68 && nb.softRecognitionOrgs.length >= 2)
  ) {
    return 'deFacto';
  }

  if (
    adHocOrHigherCount >= 1 ||
    nb.softRecognitionOrgs.length >= 1 ||
    (avgMontevideo >= 42 && nb.effectiveControl >= 55)
  ) {
    return 'adHoc';
  }

  return 'unrecognized';
}

export function joinSoftRecognitionOrg(
  state: GameState,
  orgId: SoftRecognitionOrg['id'],
): { ok: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, error: 'Chế độ này chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  const org = SOFT_ORG_MAP[orgId];
  if (!org) {
    return { ok: false, error: 'Tổ chức phi chính trị không hợp lệ.', state };
  }
  if (state.newborn.softRecognitionOrgs.includes(orgId)) {
    return { ok: false, error: `Quốc gia đã gia nhập ${org.acronym}.`, state };
  }
  if (state.newborn.effectiveControl < org.minEffectiveControl) {
    return {
      ok: false,
      error: `Cần Kiểm soát hiệu quả ≥ ${org.minEffectiveControl}% để đủ chuẩn gia nhập ${org.acronym}.`,
      state,
    };
  }
  if (state.resources.politicalCapital < org.pcCost) {
    return { ok: false, error: `Cần ${org.pcCost} Vốn chính trị.`, state };
  }
  if (state.resources.treasury < org.treasuryCost) {
    return { ok: false, error: `Cần ${org.treasuryCost} tỷ ngân khố.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - org.pcCost);
  next.resources.treasury = round1(next.resources.treasury - org.treasuryCost);
  next.newborn!.softRecognitionOrgs = [...next.newborn!.softRecognitionOrgs, orgId];

  next.core.diplomacy = round1(clamp(next.core.diplomacy + org.diplomacyGain, 0, 100));
  next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + org.nationalSpiritGain, 0, 100));

  next = recalculateMontevideo(next);
  const tier = evaluateRecognitionTier(next);
  next.diplomacy.recognitionLevel = tier;

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: `Gia nhập thành công ${org.name} (${org.acronym}), nâng vị thế công nhận mềm (${tier}).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function launchUnMembershipBid(
  state: GameState,
): { ok: boolean; admitted: boolean; error?: string; state: GameState } {
  if (!state.newborn) {
    return { ok: false, admitted: false, error: 'Chỉ áp dụng cho Quốc gia mới nổi.', state };
  }
  if (state.diplomacy.organizations.un?.status === 'member') {
    return { ok: false, admitted: true, error: 'Quốc gia đã là thành viên Hội đồng Liên quốc gia.', state };
  }

  const pcCost = 12;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, admitted: false, error: `Cần ${pcCost} Vốn chính trị để đệ trình hồ sơ HĐLQG.`, state };
  }
  if (state.newborn.effectiveControl < 70) {
    return { ok: false, admitted: false, error: 'Cần Kiểm soát hiệu quả ≥ 70% theo chuẩn Montevideo.', state };
  }
  if (state.core.diplomacy < 58) {
    return { ok: false, admitted: false, error: 'Cần Vị thế Quốc tế ≥ 58% để vận động đủ phiếu Đại hội đồng.', state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.newborn!.unBidAttempts += 1;

  // Nếu Học thuyết Hallstein còn hiệu lực và thù địch Austrava cao mà chưa có Siêu cường bảo trợ -> bị Veto chắc chắn
  if (
    next.newborn!.hallsteinActive &&
    next.newborn!.motherHostility >= 70 &&
    !next.diplomacy.patron
  ) {
    next.diplomacy.organizations.un = { id: 'un', status: 'vetoed' };
    next.macro.approval = round1(clamp(next.macro.approval - 3, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'diplomacy' as const,
        text: 'Đơn gia nhập Hội đồng Liên quốc gia bị phủ quyết (Veto) do sức ép Học thuyết Hallstein và thiếu Siêu cường bảo trợ.',
      },
      ...next.log,
    ].slice(0, 50);
    return { ok: true, admitted: false, state: next };
  }

  const deFactoCount = Object.values(next.diplomacy.nations).filter(
    (n) => n.recognition === 'deFacto' || n.recognition === 'deJure',
  ).length;
  const prob = clamp(
    0.35 +
      (next.core.diplomacy - 55) * 0.015 +
      deFactoCount * 0.08 +
      next.newborn!.softRecognitionOrgs.length * 0.06 +
      (next.diplomacy.patron ? 0.15 : 0) -
      (next.newborn!.hallsteinActive ? 0.2 : 0),
    0.1,
    0.95,
  );

  const { value, nextState } = nextFloat(next.rngState);
  next.rngState = nextState;

  if (value <= prob) {
    next.diplomacy.organizations.un = { id: 'un', status: 'member' };
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 14, 0, 100));
    next.macro.nationalSpirit = round1(clamp(next.macro.nationalSpirit + 12, 0, 100));
    next.diplomacy.recognitionLevel = 'deJure';
    for (const nation of Object.values(next.diplomacy.nations)) {
      if (nation.recognition === 'unrecognized' || nation.recognition === 'adHoc') {
        nation.recognition = 'deFacto';
      }
      nation.tradeOpen = true;
    }
    next.diplomacy.recognitionLevel = recomputeRecognitionLevel(next);
    next = recalculateMontevideo(next);
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'diplomacy' as const,
        text: 'LỊCH SỬ: Vượt qua quyền Veto, chính thức trở thành thành viên Hội đồng Liên quốc gia (De jure)!',
      },
      ...next.log,
    ].slice(0, 50);
    return { ok: true, admitted: true, state: next };
  }

  next.diplomacy.organizations.un = { id: 'un', status: 'vetoed' };
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'diplomacy' as const,
      text: 'Hồ sơ gia nhập Hội đồng Liên quốc gia chưa đủ phiếu vượt Veto tại Hội đồng Bảo an.',
    },
    ...next.log,
  ].slice(0, 50);
  return { ok: true, admitted: false, state: next };
}
