import type { DerivedModifiers, GameState, MilitaryState } from '@/types';
import { getMinistryEfficiency } from '@/engine/cabinet/efficiency';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';

export type MilitaryDoctrine = MilitaryState['doctrine'];

export interface DoctrineMeta {
  id: MilitaryDoctrine;
  name: string;
  summary: string;
  costMultiplier: number;
  combatMultiplier: number;
  coupRiskDelta: number;
  pcCost: number;
}

export const MILITARY_DOCTRINES: Record<MilitaryDoctrine, DoctrineMeta> = {
  civilianControl: {
    id: 'civilianControl',
    name: 'Dân sự hóa Chuyên nghiệp',
    summary:
      'Quân đội phi chính trị dưới quyền Bộ trưởng Quốc phòng dân sự. Sức chiến đấu cao nhất, khó dùng trấn áp nội địa.',
    costMultiplier: 1,
    combatMultiplier: 1,
    coupRiskDelta: -2,
    pcCost: 8,
  },
  counterweightGuard: {
    id: 'counterweightGuard',
    name: 'Cận vệ Đối trọng (Coup-proofing)',
    summary:
      'Lập lực lượng Cận vệ riêng canh chừng quân đội chính quy. Giảm mạnh nguy cơ đảo chính nhưng tốn chi phí Quốc phòng ×2 và giảm 40% sức chiến đấu thực tế.',
    costMultiplier: 2,
    combatMultiplier: 0.6,
    coupRiskDelta: -8,
    pcCost: 10,
  },
  divideRule: {
    id: 'divideRule',
    name: 'Chia để trị & Luân chuyển Tướng lĩnh',
    summary:
      'Cấm các binh chủng liên lạc chéo, luân chuyển chỉ huy liên tục. Ngừa đảo chính nhưng chi phí Quốc phòng ×2 và giảm 40% sức chiến đấu thực tế.',
    costMultiplier: 2,
    combatMultiplier: 0.6,
    coupRiskDelta: -6,
    pcCost: 8,
  },
  economicPrivileges: {
    id: 'economicPrivileges',
    name: 'Đặc quyền Kinh tế Quân đội',
    summary:
      'Cho phép quân đội kinh doanh viễn thông và bất động sản để mua lòng trung thành, nhưng tăng tham nhũng và cản trở cải cách.',
    costMultiplier: 1,
    combatMultiplier: 0.9,
    coupRiskDelta: -4,
    pcCost: 6,
  },
};

export function isCoupProofingDoctrine(doctrine: MilitaryDoctrine): boolean {
  return doctrine === 'counterweightGuard' || doctrine === 'divideRule';
}

export function getEffectiveCombatPower(
  military: MilitaryState,
  defenseEfficiency = 1,
): number {
  const mult = MILITARY_DOCTRINES[military.doctrine].combatMultiplier;
  return round1(clamp(military.combatPower * mult * defenseEfficiency, 0, 120));
}

export function setMilitaryDoctrine(
  state: GameState,
  doctrine: MilitaryDoctrine,
): { ok: boolean; error?: string; state: GameState } {
  if (state.security.military.doctrine === doctrine) {
    return { ok: false, error: 'Quân đội đang áp dụng học thuyết này.', state };
  }
  const meta = MILITARY_DOCTRINES[doctrine];
  if (state.resources.politicalCapital < meta.pcCost) {
    return { ok: false, error: `Cần ${meta.pcCost} Vốn chính trị để đổi học thuyết.`, state };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - meta.pcCost);
  next.security.military.doctrine = doctrine;
  next.security.military.professional = doctrine === 'civilianControl';
  next.security.military.coupRisk = round1(
    clamp(next.security.military.coupRisk + meta.coupRiskDelta, 0, 100),
  );

  if (doctrine === 'economicPrivileges') {
    next.security.military.loyalty = round1(clamp(next.security.military.loyalty + 8, 0, 100));
  } else if (doctrine === 'civilianControl') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 3, 0, 100));
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'security' as const,
      text: `Chuyển đổi học thuyết Quân đội sang: ${meta.name}.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}

export function tickMilitary(
  state: GameState,
  derived: DerivedModifiers,
): { state: GameState; coupTriggered: 'coup' | 'partyPurge' | null } {
  const next = structuredClone(state);
  const mil = next.security.military;
  const defenseBudget = next.economy.budget.defense;

  const defEff = getMinistryEfficiency(next, 'defense');

  // Cập nhật sức chiến đấu cơ bản theo ngân sách quốc phòng và hiệu suất Bộ trưởng Quốc phòng
  if (defenseBudget > 110) {
    mil.combatPower = round1(clamp(mil.combatPower + 1.5 * defEff, 0, 100));
  } else if (defenseBudget < 80) {
    mil.combatPower = round1(clamp(mil.combatPower - 2.0, 0, 100));
    mil.loyalty = round1(clamp(mil.loyalty - 3.0, 0, 100));
  }

  if (mil.doctrine === 'economicPrivileges') {
    next.macro.corruption = round1(clamp(next.macro.corruption + 0.8, 0, 100));
    mil.loyalty = round1(clamp(mil.loyalty + 0.6, 0, 100));
  }

  // Tính nguy cơ đảo chính
  const baseRisk =
    (100 - mil.loyalty) * 0.45 +
    (100 - next.macro.stability) * 0.2 +
    (defenseBudget < 75 ? 10 : 0);
  const doctrineRelief = isCoupProofingDoctrine(mil.doctrine)
    ? 0.45
    : mil.doctrine === 'civilianControl'
      ? 0.5
      : 0.7;

  mil.coupRisk = round1(
    clamp(baseRisk * doctrineRelief * derived.values.coupRiskMult, 0, 100),
  );

  // Kiểm tra đảo chính nếu coupRisk rất cao và loyalty thấp
  let coupTriggered: 'coup' | 'partyPurge' | null = null;
  if (mil.coupRisk >= 75 && mil.loyalty < 30) {
    const { value, nextState } = nextFloat(next.rngState);
    next.rngState = nextState;
    if (value < (mil.coupRisk - 55) / 100) {
      coupTriggered =
        next.setup.regime === 'oneParty' ? 'partyPurge' : 'coup';
    }
  }

  return { state: next, coupTriggered };
}
