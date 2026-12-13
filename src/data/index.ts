import codexRaw from './codex.json';
import { CodexListSchema } from './schemas';
import type { CodexEntry } from '@/types';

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
export * from './schemas';

export const CODEX_LIST: CodexEntry[] = CodexListSchema.parse(codexRaw);

export const CODEX_MAP: Record<string, CodexEntry> = Object.fromEntries(
  CODEX_LIST.map((entry) => [entry.id, entry]),
);
