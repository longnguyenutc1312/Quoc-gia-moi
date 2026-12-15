import type { GameState, RegimeId } from '@/types';
import { BALANCE } from '@/data/balance';
import { REGIME_MAP } from '@/data/institutions/regimes';
import { ensureCabinetState } from '@/engine/cabinet/appoint';
import { ensurePhase6State } from '@/engine/economy/phase6Defaults';
import { inferForeignDoctrine } from '@/engine/diplomacy/doctrines';

export const CURRENT_SAVE_VERSION = 6;

export interface MigrationResult {
  ok: boolean;
  state?: GameState;
  migratedFrom?: number;
  error?: string;
}

/**
 * Nâng cấp an toàn dữ liệu save từ các phiên bản cũ (v1 -> v2)
 * hoặc bổ sung các trường tùy chọn để tương thích ngược.
 */
export function migrateSaveData(raw: unknown): MigrationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Dữ liệu lưu game không phải đối tượng hợp lệ.' };
  }

  const clone = structuredClone(raw) as Record<string, unknown>;
  const rawVersion = typeof clone.version === 'number' ? clone.version : 1;

  if (rawVersion > CURRENT_SAVE_VERSION) {
    return {
      ok: false,
      error: `Phiên bản file lưu (v${rawVersion}) mới hơn phiên bản trò chơi hiện tại (v${CURRENT_SAVE_VERSION}).`,
    };
  }

  if (clone.setup && typeof clone.setup === 'object') {
    const setupObj = clone.setup as Record<string, unknown>;
    if (typeof setupObj.regime === 'string' && REGIME_MAP[setupObj.regime as RegimeId]?.hidden) {
      setupObj.regime = 'presidential';
      if (setupObj.electoralSystem === 'none') {
        setupObj.electoralSystem = 'twoRound';
      }
    }
  }

  if (clone.calendar && typeof clone.calendar === 'object') {
    const cal = clone.calendar as Record<string, unknown>;
    if (typeof cal.endlessMode !== 'boolean') cal.endlessMode = false;
    if (cal.termCompletedAtTurn === undefined) cal.termCompletedAtTurn = null;
    if (typeof cal.maxTurns !== 'number') cal.maxTurns = BALANCE.MAX_TURNS;
  }

  if (clone.events && typeof clone.events === 'object') {
    const ev = clone.events as Record<string, unknown>;
    if (!Array.isArray(ev.activeCrises)) ev.activeCrises = [];
    if (!Array.isArray(ev.scheduledEvents)) ev.scheduledEvents = [];
    if (!Array.isArray(ev.timedEffects)) ev.timedEffects = [];
    if (!ev.cooldowns || typeof ev.cooldowns !== 'object') ev.cooldowns = {};
    if (!ev.flags || typeof ev.flags !== 'object') ev.flags = {};
  }
  if (clone.resourcesClimate && typeof clone.resourcesClimate === 'object') {
    const rc = clone.resourcesClimate as Record<string, unknown>;
    if (typeof rc.swfActive !== 'boolean') rc.swfActive = false;
    if (typeof rc.swfBalance !== 'number') rc.swfBalance = 0;
    if (typeof rc.swfRuleBroken !== 'boolean') rc.swfRuleBroken = false;
  }
  if (!clone.regimeTransition || typeof clone.regimeTransition !== 'object') {
    clone.regimeTransition = {
      active: false,
      direction: null,
      step: 1,
      risk: 0,
      vetoStrategy: null,
      stepsCompleted: [],
      history: [],
      reactionTurns: 0,
    };
  } else {
    const rt = clone.regimeTransition as Record<string, unknown>;
    if (!Array.isArray(rt.stepsCompleted)) rt.stepsCompleted = [];
    if (!Array.isArray(rt.history)) rt.history = [];
    if (typeof rt.active !== 'boolean') rt.active = false;
    if (typeof rt.step !== 'number') rt.step = 1;
    if (typeof rt.risk !== 'number') rt.risk = 0;
    if (typeof rt.reactionTurns !== 'number') rt.reactionTurns = 0;
    if (rt.vetoStrategy === undefined) rt.vetoStrategy = null;
    if (rt.direction === undefined) rt.direction = null;
  }

  if (clone.diplomacy && typeof clone.diplomacy === 'object') {
    const dip = clone.diplomacy as Record<string, unknown>;
    if (typeof dip.recognitionLevel !== 'string') dip.recognitionLevel = 'deJure';
    if (!Array.isArray(dip.sanctions)) dip.sanctions = [];
    if (typeof dip.hedging !== 'boolean') dip.hedging = false;
    if (dip.softPowerProgram === undefined) dip.softPowerProgram = null;
    if (typeof dip.antiCoercionInstrument !== 'boolean') dip.antiCoercionInstrument = false;
    const validDoctrines = ['bamboo','bebasAktif','multiAlignment','armedNeutrality','poisonShrimp','transactional','mediation','normativePower','pandaWolf','bigStick'];
    if (!validDoctrines.includes(String(dip.doctrine))) {
      const setup = clone.setup && typeof clone.setup === 'object' ? clone.setup as GameState['setup'] : null;
      dip.doctrine = setup ? inferForeignDoctrine({setup}) : 'bamboo';
    }
    if (dip.doctrinePhase !== 'panda' && dip.doctrinePhase !== 'wolf') dip.doctrinePhase = 'panda';
    if (typeof dip.doctrineCooldown !== 'number') dip.doctrineCooldown = 0;
    if (typeof dip.doctrineTransitionLag !== 'number') dip.doctrineTransitionLag = 0;
    if (dip.firstVisitNationId === undefined) dip.firstVisitNationId = null;
    if (!Array.isArray(dip.activeTreaties)) dip.activeTreaties = [];
    if (dip.pendingSummit === undefined) dip.pendingSummit = null;
    if (dip.nations && typeof dip.nations === 'object') {
      for (const relation of Object.values(dip.nations as Record<string, Record<string, unknown>>)) {
        if (!['normal','comprehensive','strategic','csp'].includes(String(relation.partnershipTier))) relation.partnershipTier='normal';
        if (typeof relation.stateVisitUsed !== 'boolean') relation.stateVisitUsed=false;
      }
    }
  }
  if (clone.security && typeof clone.security === 'object') {
    const security = clone.security as Record<string, unknown>;
    if (typeof security.cyberDefense !== 'boolean') security.cyberDefense = false;
    if (typeof security.cyberResilience !== 'number') security.cyberResilience = 0;
  }

  if (clone.newborn === undefined) {
    clone.newborn = null;
  }
  if (clone.outcome === undefined) {
    clone.outcome = null;
  }
  if (!Array.isArray(clone.history)) {
    clone.history = [];
  }
  if (!Array.isArray(clone.log)) {
    clone.log = [];
  }
  if (clone.economy && typeof clone.economy === 'object') {
    const econ = clone.economy as Record<string, unknown>;
    if (!Array.isArray(econ.infraProjects)) {
      econ.infraProjects = [];
    }
  }

  if (
    !clone.macro ||
    typeof clone.macro !== 'object' ||
    !clone.core ||
    typeof clone.core !== 'object'
  ) {
    return {
      ok: false,
      error: 'Dữ liệu lưu game thiếu trường thông tin quốc gia bắt buộc.',
    };
  }

  const hydrated = ensurePhase6State(clone as unknown as GameState);
  hydrated.cabinet = ensureCabinetState(hydrated);

  if (!hydrated.globalOrder) {
    hydrated.globalOrder = {
      enabled: Boolean(hydrated.setup?.multipolarEnabled),
      worldOrder: 'rulesBased',
      globalTension: 25,
      nextShiftInTurns: 12,
    };
  }
  if (!hydrated.dynasty) {
    hydrated.dynasty = {
      generation: 1,
      totalYearsElapsed: 0,
      previousLeaders: [],
      inheritedBuffs: [],
    };
  }
  hydrated.dynasty.regimeTransitions ??= [];
  if (hydrated.exile === undefined) {
    hydrated.exile = null;
  }
  if (hydrated.asymmetricScenario === undefined) {
    hydrated.asymmetricScenario = hydrated.setup?.asymmetricScenario ?? null;
  }
  if (!hydrated.advisor) {
    hydrated.advisor = {
      activeAdvisorId: null,
      hiredTurn: null,
      tenureTurns: 0,
      shadowInfluence: 0,
    };
  }

  hydrated.version = CURRENT_SAVE_VERSION;

  return {
    ok: true,
    state: hydrated,
    migratedFrom: rawVersion,
  };
}
