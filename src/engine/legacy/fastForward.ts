import type {
  ExitType,
  FutureOutcome,
  GameState,
  LegacyEndSnapshot,
  Outcome,
} from '@/types';
import { clamp, round1, round2 } from '@/engine/core/math';

export function deriveExitType(outcome: Outcome | null): ExitType {
  if (!outcome) return 'TERM_END';
  if (outcome.kind === 'victory') return 'TERM_END';
  switch (outcome.reason) {
    case 'electionLost':
    case 'noConfidence':
    case 'coalitionCollapse':
      return 'LOST_ELECTION';
    case 'coup':
    case 'palaceCoup':
    case 'partyPurge':
    case 'revolution':
    case 'impeachment':
    case 'secessionCollapse':
    case 'reannexation':
    case 'default':
    default:
      return 'COUP_OR_REVOLT';
  }
}

export function extractEndSnapshot(state: GameState): LegacyEndSnapshot {
  const gdpPpp = state.macro.gdpPpp ?? state.macro.gdp * 1.15;
  const popTotal =
    state.demographics !== undefined
      ? Math.max(1, state.demographics.young + state.demographics.working + state.demographics.elderly)
      : 20;
  // Quy đổi GDP PPP bình quân đầu người (đơn vị nghìn USD)
  const gdpPppPerCapita = round1((gdpPpp / popTotal) * 2.5);

  const ruleOfLaw = round2(clamp(state.core.ruleOfLaw / 100, 0, 1));
  const debtToGdp = round2(clamp(state.macro.publicDebt / Math.max(1, state.macro.gdp), 0, 3));
  const coreTech = round1(clamp(state.industrial?.coreTech ?? 30, 0, 100));
  const eduQuality = round2(clamp((state.demographics?.eduQuality ?? 55) / 100, 0, 1));
  const dependencyRatio =
    state.demographics !== undefined
      ? round2(
          (state.demographics.young + state.demographics.elderly) /
            Math.max(0.1, state.demographics.working),
        )
      : 0.48;
  const corruption = round2(clamp(state.macro.corruption / 100, 0, 1));

  return {
    gdpPppPerCapita,
    ruleOfLaw,
    debtToGdp,
    coreTech,
    eduQuality,
    dependencyRatio,
    corruption,
  };
}

/**
 * Điểm Nền tảng Dài hạn (Foundation_Score: -100 đến +100)
 */
export function computeFoundationScore(s: LegacyEndSnapshot): number {
  const raw =
    30.0 * (s.ruleOfLaw - 0.5) +
    0.4 * s.coreTech +
    25.0 * (s.eduQuality - 0.5) -
    40.0 * Math.max(0, s.debtToGdp - 0.8) -
    30.0 * Math.max(0, s.dependencyRatio - 0.65) -
    35.0 * s.corruption;
  return round1(clamp(raw, -100, 100));
}

export function classifyFutureOutcome(foundationScore: number): FutureOutcome {
  if (foundationScore >= 40) return 'GOLDEN_AGE';
  if (foundationScore >= 0) return 'STAGNATION';
  return 'COLLAPSE';
}
