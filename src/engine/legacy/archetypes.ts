import type {
  ExitType,
  FutureOutcome,
  GameState,
  LegacyArchetype,
  LegacyArchive,
  LegacyEndSnapshot,
  LegacyRecord,
} from '@/types';
import { LEGACY_ARCHETYPES, LEGACY_ARCHETYPE_MAP } from '@/data/legacyArchetypes';
import { round1 } from '@/engine/core/math';
import {
  classifyFutureOutcome,
  computeFoundationScore,
  deriveExitType,
  extractEndSnapshot,
} from './fastForward';
import {
  buildHistoriographyNote,
  computeFinalLegacyScore,
  computeHistorianBias,
} from './historiography';

export const LEGACY_STORAGE_KEY = 'quoc-gia-moi:legacy';

export function resolveLegacyArchetype(
  state: GameState,
  snapshot: LegacyEndSnapshot,
  exitType: ExitType,
  futureOutcome: FutureOutcome,
): LegacyArchetype {
  const picks: string[] = [];

  if (state.newborn !== null && state.diplomacy.organizations.un?.status === 'member') {
    picks.push('father_of_nation');
  }
  if (
    state.core.ruleOfLaw >= 85 &&
    snapshot.corruption < 0.2 &&
    exitType === 'TERM_END'
  ) {
    picks.push('rule_of_law_architect');
  }
  if (
    (snapshot.corruption > 0.65 || (state.legislature.termLimitRemoved && exitType === 'COUP_OR_REVOLT'))
  ) {
    picks.push('institutional_gravedigger');
  }
  if (
    snapshot.coreTech > 70 &&
    (state.macro.gini ?? 36) < 38 &&
    state.macro.gdpIndex >= 115
  ) {
    picks.push('economic_miracle_architect');
  }
  if (snapshot.debtToGdp > 1.2 || state.macro.inflation > 18) {
    picks.push('bankrupt_populist');
  }
  if (
    exitType === 'COUP_OR_REVOLT' &&
    (state.outcome?.reason === 'coup' ||
      state.outcome?.reason === 'palaceCoup' ||
      state.outcome?.reason === 'partyPurge')
  ) {
    picks.push('shadow_of_generals');
  }
  if (snapshot.coreTech >= 65 && ((state.industrial?.unicorns ?? 0) >= 2 || state.industrial?.siliconShieldActive)) {
    picks.push('silicon_shield_builder');
  }
  if (
    (state.resourcesClimate?.greenRatio ?? 0) >= 55 &&
    (state.resourcesClimate?.climateRisk ?? 50) < 35
  ) {
    picks.push('green_transition_pioneer');
  }
  if (snapshot.ruleOfLaw < 0.45 && snapshot.corruption < 0.25 && state.macro.gdpIndex >= 110) {
    picks.push('pragmatic_autocrat');
  }
  if (state.core.diplomacy >= 75) {
    picks.push('diplomatic_tightrope_artist');
  }
  if (snapshot.debtToGdp <= 0.55 && state.macro.creditRating !== 'D' && state.macro.creditRating !== 'CCC') {
    picks.push('austerity_technocrat');
  }
  if (snapshot.ruleOfLaw >= 0.68 && state.macro.approval >= 60) {
    picks.push('velvet_reformer');
  }
  if (exitType === 'LOST_ELECTION' && snapshot.ruleOfLaw >= 0.55 && snapshot.corruption < 0.45) {
    picks.push('tragic_idealist');
  }

  if (picks.length === 0) {
    if (futureOutcome === 'COLLAPSE') {
      picks.push('institutional_gravedigger');
    } else if (futureOutcome === 'GOLDEN_AGE') {
      picks.push('velvet_reformer');
    } else {
      picks.push('keeper_of_stagnation');
    }
  }

  const resolved = picks
    .map((id) => LEGACY_ARCHETYPE_MAP[id])
    .filter((a): a is LegacyArchetype => Boolean(a))
    .sort((a, b) => b.priority - a.priority);

  return resolved[0] ?? LEGACY_ARCHETYPES[LEGACY_ARCHETYPES.length - 1];
}

export function buildLegacyRecord(state: GameState): LegacyRecord {
  const exitType = deriveExitType(state.outcome);
  const endSnapshot = extractEndSnapshot(state);
  const foundationScore = computeFoundationScore(endSnapshot);
  const futureOutcome = classifyFutureOutcome(foundationScore);
  const historianBias = computeHistorianBias(exitType, futureOutcome);
  const yearsInPower = round1(Math.max(0.25, state.calendar.turn / 4));
  const finalLegacyScore = computeFinalLegacyScore(
    endSnapshot.gdpPppPerCapita,
    foundationScore,
    yearsInPower,
    historianBias,
  );
  const archetype = resolveLegacyArchetype(state, endSnapshot, exitType, futureOutcome);
  const historiographyNote = buildHistoriographyNote(
    exitType,
    futureOutcome,
    state.setup.name,
  );

  return {
    id: `leg_${state.calendar.turn}_${Date.now()}`,
    nationName: state.setup.name,
    leaderName: `Nguyên thủ ${state.setup.name}`,
    completedAtIso: new Date().toISOString(),
    yearsInPower,
    exitType,
    foundationScore,
    futureOutcome,
    historianBias,
    finalLegacyScore,
    archetypeId: archetype.id,
    archetypeName: archetype.name,
    textbookExcerpt: archetype.textbookQuote,
    historiographyNote,
    endSnapshot,
  };
}

export function loadLegacyArchive(): LegacyArchive {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { unlockedArchetypeIds: [], records: [] };
  }
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { unlockedArchetypeIds: [], records: [] };
    const parsed = JSON.parse(raw) as Partial<LegacyArchive>;
    return {
      unlockedArchetypeIds: Array.isArray(parsed.unlockedArchetypeIds)
        ? parsed.unlockedArchetypeIds
        : [],
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return { unlockedArchetypeIds: [], records: [] };
  }
}

export function saveLegacyRecord(record: LegacyRecord): LegacyArchive {
  const current = loadLegacyArchive();
  const unlockedSet = new Set(current.unlockedArchetypeIds);
  unlockedSet.add(record.archetypeId);
  const nextArchive: LegacyArchive = {
    unlockedArchetypeIds: Array.from(unlockedSet),
    records: [record, ...current.records].slice(0, 30),
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(nextArchive));
  }
  return nextArchive;
}

export function clearLegacyArchive(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
}
