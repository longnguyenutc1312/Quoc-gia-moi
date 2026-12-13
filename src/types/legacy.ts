export type ExitType = 'TERM_END' | 'LOST_ELECTION' | 'COUP_OR_REVOLT';

export type FutureOutcome = 'GOLDEN_AGE' | 'STAGNATION' | 'COLLAPSE';

export interface LegacyEndSnapshot {
  gdpPppPerCapita: number;
  ruleOfLaw: number; // 0.0 - 1.0
  debtToGdp: number; // ratio e.g. 0.65
  coreTech: number; // 0 - 100
  eduQuality: number; // 0.0 - 1.0
  dependencyRatio: number; // ratio e.g. 0.45
  corruption: number; // 0.0 - 1.0
}

export interface LegacyRecord {
  id: string;
  nationName: string;
  leaderName: string;
  completedAtIso: string;
  yearsInPower: number;
  exitType: ExitType;
  foundationScore: number;
  futureOutcome: FutureOutcome;
  historianBias: number;
  finalLegacyScore: number;
  archetypeId: string;
  archetypeName: string;
  textbookExcerpt: string;
  historiographyNote: string;
  endSnapshot: LegacyEndSnapshot;
}

export type LegacyArchetypeCategory = 'triumph' | 'pragmatic' | 'cautionary' | 'crisis';

export interface LegacyArchetype {
  id: string;
  name: string;
  subtitle: string;
  category: LegacyArchetypeCategory;
  badgeTone: 'emerald' | 'amber' | 'rose' | 'indigo';
  criteriaHint: string;
  textbookQuote: string;
  priority: number;
}

export interface LegacyArchive {
  unlockedArchetypeIds: string[];
  records: LegacyRecord[];
}
