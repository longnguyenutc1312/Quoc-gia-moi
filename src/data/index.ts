import codexRaw from './codex.json';
import policiesRaw from './policies.json';
import conflictMemosRaw from './events/conflictMemos.json';
import headlinesRaw from './headlines.json';
import {
  CodexListSchema,
  ConflictMemoListSchema,
  HeadlinesDataSchema,
  PolicyListSchema,
  type HeadlinesData,
} from './schemas';
import type { CodexEntry, EventCard, PolicyNode } from '@/types';

export * from './balance';
export * from './institutions/stateStructures';
export * from './institutions/regimes';
export * from './institutions/electoralSystems';
export * from './institutions/constitutionalReview';
export * from './institutions/legalSystems';
export * from './institutions/gameModes';
export * from './presets';
export * from './scenarios';
export * from './regions';
export * from './factions';
export * from './ministries';
export * from './parties';
export * from './schemas';

export const CODEX_LIST: CodexEntry[] = CodexListSchema.parse(codexRaw);

export const CODEX_MAP: Record<string, CodexEntry> = Object.fromEntries(
  CODEX_LIST.map((entry) => [entry.id, entry]),
);

export const POLICIES: PolicyNode[] = PolicyListSchema.parse(policiesRaw) as PolicyNode[];

export const POLICY_MAP: Record<string, PolicyNode> = Object.fromEntries(
  POLICIES.map((p) => [p.id, p]),
);

export const CONFLICT_MEMOS: EventCard[] = ConflictMemoListSchema.parse(
  conflictMemosRaw,
) as EventCard[];

export const CONFLICT_MEMO_MAP: Record<string, EventCard> = Object.fromEntries(
  CONFLICT_MEMOS.map((m) => [m.id, m]),
);

export const HEADLINES_DATA: HeadlinesData = HeadlinesDataSchema.parse(headlinesRaw);
