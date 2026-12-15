import type { GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import type { LogisticsInput, StartWarInput, WarfareState } from './types';

export const createWarfareDefaults = (): WarfareState => ({
  phase: 'peace', conflictLevel: 'none', casusBelli: null, mobilization: null,
  turnsAtWar: 0, victoryPoints: 0, warExhaustion: 0, internationalAlert: 0,
  ammunition: 100, drones: 100, electronicWarfare: 50, frontline: 0,
  occupiedRegions: [], peaceConferenceAvailable: false, postwarPolicy: null,
  wartimeEconomy: false, sanctionsActive: false, frozenForeignReserves: 0,
  swiftDisconnected: false, iccWarrant: false, stimsonDoctrineLocked: false,
});

export function ensureWarfareState<T extends GameState>(state: T): T & { warfare: WarfareState } {
  const current = (state as T & { warfare?: Partial<WarfareState> }).warfare;
  const defaults = createWarfareDefaults();
  const finite = (value: unknown, fallback: number): number => typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  (state as T & { warfare: WarfareState }).warfare = {
    ...defaults, ...current,
    phase: ['peace','front','peaceConference','postwar'].includes(String(current?.phase)) ? current!.phase! : defaults.phase,
    turnsAtWar: Math.max(0, finite(current?.turnsAtWar, defaults.turnsAtWar)),
    victoryPoints: clamp(finite(current?.victoryPoints, defaults.victoryPoints), 0, 100),
    warExhaustion: clamp(finite(current?.warExhaustion, defaults.warExhaustion), 0, 100),
    internationalAlert: clamp(finite(current?.internationalAlert, defaults.internationalAlert), 0, 100),
    ammunition: clamp(finite(current?.ammunition, defaults.ammunition), 0, 100),
    drones: clamp(finite(current?.drones, defaults.drones), 0, 100),
    electronicWarfare: clamp(finite(current?.electronicWarfare, defaults.electronicWarfare), 0, 100),
    frontline: clamp(finite(current?.frontline, defaults.frontline), 0, 100),
    conflictLevel: ['none','border_limited','proxy','total_war'].includes(String(current?.conflictLevel)) ? current!.conflictLevel! : mapConflictLevel(current?.conflictLevel),
    frozenForeignReserves: clamp(finite(current?.frozenForeignReserves, defaults.frozenForeignReserves), 0, 100),
    wartimeEconomy: typeof current?.wartimeEconomy === 'boolean' ? current.wartimeEconomy : defaults.wartimeEconomy,
    sanctionsActive: typeof current?.sanctionsActive === 'boolean' ? current.sanctionsActive : defaults.sanctionsActive,
    swiftDisconnected: typeof current?.swiftDisconnected === 'boolean' ? current.swiftDisconnected : defaults.swiftDisconnected,
    iccWarrant: typeof current?.iccWarrant === 'boolean' ? current.iccWarrant : defaults.iccWarrant,
    stimsonDoctrineLocked: typeof current?.stimsonDoctrineLocked === 'boolean' ? current.stimsonDoctrineLocked : defaults.stimsonDoctrineLocked,
    occupiedRegions: Array.isArray(current?.occupiedRegions) ? current.occupiedRegions.filter((r) => r && typeof r.regionId === 'string').map((r) => ({
      ...r, population: Math.max(0, finite(r.population, 0)), garrison: Math.max(0, finite(r.garrison, 0)),
      garrisonPerThousand: Math.max(0, finite(r.garrisonPerThousand, r.population > 0 ? r.garrison * 1000 / r.population : 0)),
      insurgency: clamp(finite(r.insurgency, 0), 0, 100),
      policy: r.policy === 'hardSuppression' || r.policy === 'heartsAndMinds' ? r.policy : 'none',
    })) : [],
  };
  return state as T & { warfare: WarfareState };
}

export function startRegionalWar<T extends GameState>(state: T, input: StartWarInput): T & { warfare: WarfareState } {
  const next = structuredClone(state);
  const hydrated = ensureWarfareState(next);
  if (hydrated.warfare.phase !== 'peace') return hydrated;
  const level = mapConflictLevel(input.conflictLevel);
  const intensity = level === 'total_war' ? 30 : level === 'proxy' ? 18 : 10;
  hydrated.warfare = { ...createWarfareDefaults(), phase: 'front', ...input, conflictLevel: level,
    internationalAlert: intensity + (input.casusBelli === 'minorityProtection' ? 0 : 8),
    warExhaustion: input.mobilization === 'general' ? 10 : 0 };
  if (level === 'total_war') {
    hydrated.warfare.sanctionsActive = true;
    hydrated.warfare.frozenForeignReserves = 50;
    hydrated.warfare.swiftDisconnected = true;
  }
  hydrated.log = [{ turn: hydrated.calendar.turn, category: 'security' as const, text: `Phát động chiến dịch: ${labelConflict(level ?? 'none')} với cớ ${labelCasus(input.casusBelli)}.` }, ...hydrated.log].slice(0, 50);
  return hydrated;
}

export function setWarfareLogistics<T extends GameState>(state: T, input: LogisticsInput): T & { warfare: WarfareState } {
  const next = ensureWarfareState(structuredClone(state));
  if (next.warfare.phase !== 'front') return next;
  next.warfare.ammunition = clamp(input.ammunition, 0, 100);
  next.warfare.drones = clamp(input.drones, 0, 100);
  next.warfare.electronicWarfare = clamp(input.electronicWarfare, 0, 100);
  return next;
}

/** Tiêu hao hậu cần và tăng kiệt quệ mỗi quý; hòa bình mở khi đủ điểm hoặc kiệt quệ. */
export function tickWarfare<T extends GameState>(state: T): T & { warfare: WarfareState } {
  const next = ensureWarfareState(state);
  const war = next.warfare;
  if (war.phase === 'front') {
    war.turnsAtWar += 1;
    const power = (war.ammunition * 0.45 + war.drones * 0.35 + war.electronicWarfare * 0.2) / 100;
    war.victoryPoints = round1(clamp(war.victoryPoints + (power * 8) - 2, 0, 100));
    war.ammunition = round1(clamp(war.ammunition - 12, 0, 100));
    war.drones = round1(clamp(war.drones - 10, 0, 100));
    war.warExhaustion = round1(clamp(war.warExhaustion + (war.conflictLevel === 'total_war' ? 8 : 4), 0, 100));
    if (war.ammunition <= 0) war.wartimeEconomy = true;
    if (war.wartimeEconomy) {
      next.macro.inflation = round1(clamp(next.macro.inflation + 1.5, -5, 150));
      next.macro.gdpGrowth = round1(next.macro.gdpGrowth + 0.75);
      next.macro.approval = round1(clamp(next.macro.approval - 1, 0, 100));
    }
    if (war.victoryPoints >= 60 || war.warExhaustion >= 75) {
      war.phase = 'peaceConference'; war.peaceConferenceAvailable = true;
    }
  } else if (war.phase === 'postwar') {
    for (const region of war.occupiedRegions) {
      region.garrisonPerThousand = region.population > 0 ? region.garrison * 1000 / region.population : 0;
      const garrisonPressure = region.garrisonPerThousand < 10 ? 8 : region.garrisonPerThousand < 20 ? 3 : 0;
      const policyEffect = region.policy === 'heartsAndMinds' ? -10 : region.policy === 'hardSuppression' ? 5 : 0;
      region.insurgency = round1(clamp(region.insurgency + garrisonPressure + policyEffect, 0, 100));
      if (region.insurgency >= 100) {
        next.resources.treasury = round1(Math.max(0, next.resources.treasury - 5));
      }
    }
    if (war.sanctionsActive) next.macro.gdpGrowth = round1(next.macro.gdpGrowth - 1);
    if (war.occupiedRegions.length > 0 && war.occupiedRegions.every((region) => region.insurgency <= 15)) {
      war.phase = 'peace';
      war.conflictLevel = 'none';
      war.wartimeEconomy = false;
    }
  }
  return next;
}

function mapConflictLevel(level: unknown): WarfareState['conflictLevel'] {
  if (level === 'border_limited' || level === 'limited') return 'border_limited';
  if (level === 'proxy') return 'proxy';
  if (level === 'total_war' || level === 'total') return 'total_war';
  return 'none';
}
function labelConflict(level: string | null | undefined): string { return ({none:'hòa bình',border_limited:'xung đột biên giới giới hạn',proxy:'chiến tranh ủy nhiệm',total_war:'chiến tranh tổng lực'} as Record<string,string>)[level ?? ''] ?? 'không rõ'; }
function labelCasus(casus: string | null | undefined): string { return ({minorityProtection:'bảo vệ thiểu số đồng hương',historicalClaim:'tranh chấp lịch sử',bufferSecurity:'an ninh vùng đệm'} as Record<string,string>)[casus ?? ''] ?? 'không rõ'; }
