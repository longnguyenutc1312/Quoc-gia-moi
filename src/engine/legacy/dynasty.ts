import type { DynastyTransitionMode, GameState, TurnSnapshot } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1 } from '@/engine/core/math';
import { createDefaultCabinetState } from '@/engine/cabinet/appoint';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import { drawTurnEvents } from '@/engine/events/deck';
import { buildLegacyRecord } from '@/engine/legacy/archetypes';

export interface DynastyBuffMeta {
  id: string;
  name: string;
  kind: 'buff' | 'debuff';
  description: string;
}

export const DYNASTY_BUFF_META: Record<string, DynastyBuffMeta> = {
  debtBurden: {
    id: 'debtBurden',
    name: 'Gánh nặng Nợ cũ',
    kind: 'debuff',
    description:
      'Tỷ lệ Nợ/GDP vượt 100% từ thế hệ trước khiến thị trường thận trọng và áp lực trả lãi gia tăng.',
  },
  siliconShield: {
    id: 'siliconShield',
    name: 'Lá chắn Silicon',
    kind: 'buff',
    description:
      'Thừa hưởng nền tảng Công nghệ lõi > 75: giảm 60% thiệt hại cấm vận và giữ vị thế chiến lược.',
  },
  agingBomb: {
    id: 'agingBomb',
    name: 'Quả bom Già hóa',
    kind: 'debuff',
    description:
      'Tỷ lệ người cao tuổi vượt 22% gây áp lực an sinh xã hội và thiếu hụt lao động cho thế hệ mới.',
  },
  regimeShock: {
    id: 'regimeShock',
    name: 'Tàn dư Chế độ cũ',
    kind: 'debuff',
    description:
      'Cú sốc đổi chế độ (+5 năm) để lại phe phái chia rẽ và áp suất ngầm dai dẳng.',
  },
};

/**
 * Chuyển giao sang thế hệ lãnh đạo tiếp theo (Dynasty / Legacy Chain):
 * - Chuyển giao Hòa bình: +20 năm
 * - Cú sốc Đổi chế độ: +5 năm
 * Giữ nguyên toàn bộ nền tảng vật chất (GDP, Debt, Core_Tech, Res_Stock, Climate_Risk, 3 nhóm tuổi, World_Order).
 * Đặt lại PC = 50, Lòng dân/Tín nhiệm = 60 ("tuần trăng mật"), Nội các 5 Bộ trưởng mới và gắn buff/debuff di sản.
 */
export function startNextGeneration(
  state: GameState,
  mode: DynastyTransitionMode = 'peaceful',
): GameState {
  const next = ensurePhase6State(structuredClone(state));
  const outgoingRecord = next.legacy ?? buildLegacyRecord(next);

  const prevDynasty = next.dynasty ?? {
    generation: 1,
    totalYearsElapsed: 0,
    previousLeaders: [],
    inheritedBuffs: [],
  };

  const yearJump = mode === 'peaceful' ? 20 : 5;
  const yearsInPower = Math.max(1, Math.ceil(next.calendar.turn / BALANCE.QUARTERS_PER_YEAR));

  // Tính buff / debuff di sản dựa trên nền tảng vật chất hiện tại
  const inheritedBuffs: string[] = [];
  if (next.macro.publicDebt / Math.max(1, next.macro.gdp) > 1.0) {
    inheritedBuffs.push('debtBurden');
  }
  if ((next.industrial?.coreTech ?? 0) > 75) {
    inheritedBuffs.push('siliconShield');
  }
  if ((next.demographics?.elderly ?? 0) > 22) {
    inheritedBuffs.push('agingBomb');
  }
  if (mode === 'regimeShift') {
    inheritedBuffs.push('regimeShock');
  }

  next.dynasty = {
    generation: prevDynasty.generation + 1,
    totalYearsElapsed: prevDynasty.totalYearsElapsed + yearsInPower + yearJump,
    previousLeaders: [...prevDynasty.previousLeaders, outgoingRecord],
    inheritedBuffs,
  };

  // Bảo toàn nền tảng vật chất: GDP, Debt, Core_Tech, Res_Stock, Climate_Risk, 3 nhóm tuổi, World_Order
  // Đặt lại trạng thái lãnh đạo mới ("tuần trăng mật")
  next.status = 'playing';
  next.outcome = null;
  next.legacy = undefined;
  next.exile = null;

  next.resources.politicalCapital = 50;
  next.macro.approval = 60;
  next.core.population = round1(clamp(Math.max(next.core.population, 60), 0, 100));
  for (const grp of Object.values(next.population)) {
    grp.satisfaction = round1(clamp(Math.max(grp.satisfaction, 58), 0, 100));
  }

  if (mode === 'regimeShift') {
    next.macro.stability = round1(clamp(Math.max(next.macro.stability, 42), 20, 75));
    next.hidden.undergroundPressure = 28;
    next.macro.polarization = round1(clamp(next.macro.polarization + 10, 0, 100));
  } else {
    next.macro.stability = round1(clamp(Math.max(next.macro.stability, 62), 35, 95));
    next.hidden.undergroundPressure = 8;
  }
  next.hidden.scandalHeat = 0;

  // Sinh Nội các mới
  next.cabinet = createDefaultCabinetState(next.setup, next.legislature.parliament.parties);

  // Cập nhật lịch sang thế hệ mới
  next.calendar = {
    ...next.calendar,
    turn: 1,
    year: next.calendar.year + yearJump,
    quarter: 1,
    phase: 'briefing',
    termNumber: next.calendar.termNumber + 1,
    turnsUntilElection: next.setup.electoralSystem === 'none' ? null : 16,
    maxTurns: BALANCE.MAX_TURNS,
    endlessMode: false,
    termCompletedAtTurn: null,
  };

  // Xóa sự kiện cũ, rút sự kiện mới
  next.events.hand = [];
  next.events.activeCrises = [];
  const draw = drawTurnEvents(next, 2);
  next.events.hand = draw.drawn;
  next.rngState = draw.nextRngState;

  const snapshot: TurnSnapshot = {
    turn: 1,
    core: next.core,
    stability: next.macro.stability,
    approval: next.macro.approval,
    gdpGrowth: next.macro.gdpGrowth,
    inflation: next.macro.inflation,
    treasury: next.resources.treasury,
    corruption: next.macro.corruption,
    gdp: next.macro.gdp,
    gdpPpp: next.macro.gdpPpp,
    unemployment: next.macro.unemployment,
    gini: next.macro.gini,
    fdiStock: next.industrial?.fdiStock,
    coreTech: next.industrial?.coreTech,
    unicorns: next.industrial?.unicorns,
    young: next.demographics?.young,
    working: next.demographics?.working,
    elderly: next.demographics?.elderly,
    greenRatio: next.resourcesClimate?.greenRatio,
    climateRisk: next.resourcesClimate?.climateRisk,
    energySupply: next.resourcesClimate?.energySupply,
    energyDemand: next.resourcesClimate?.energyDemand,
    resStock: next.resourcesClimate?.resStock,
  };
  next.history = [snapshot];

  const modeLabel = mode === 'peaceful' ? 'Chuyển giao Hòa bình (+20 năm)' : 'Cú sốc Đổi chế độ (+5 năm)';
  next.log = [
    {
      turn: 1,
      category: 'policy' as const,
      text: `Thế hệ lãnh đạo thứ ${next.dynasty.generation} nhậm chức (${modeLabel}). Kế thừa đầy đủ nền tảng kinh tế, công nghệ và dân số.`,
    },
    ...next.log.slice(0, 20),
  ];

  return next;
}
