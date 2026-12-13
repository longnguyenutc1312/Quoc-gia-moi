import { describe, expect, it } from 'vitest';
import {
  ALL_EVENTS,
  CABINET_EVENTS,
  CODEX_LIST,
  CODEX_MAP,
  CONFLICT_MEMOS,
  CONSTITUTIONAL_REVIEWS,
  CRISES,
  DILEMMAS,
  DIPLOMACY_EVENTS,
  ELECTORAL_SYSTEMS,
  GAME_MODES,
  HEADLINES_DATA,
  LEGACY_ARCHETYPES,
  LEGAL_SYSTEMS,
  MINISTER_POOL,
  NATIONS,
  NATION_PRESETS,
  NEWBORN_EVENTS,
  ORGANIZATIONS,
  PHASE6_EVENTS,
  POLICIES,
  REGIMES,
  STATE_STRUCTURES,
} from '@/data';
import {
  CabinetEventListSchema,
  CodexListSchema,
  ConflictMemoListSchema,
  CrisisListSchema,
  DilemmaListSchema,
  DiplomacyEventListSchema,
  HeadlinesDataSchema,
  NewbornEventListSchema,
  Phase6EventListSchema,
  PolicyListSchema,
} from '@/data/schemas';
import { validateSetup } from '@/engine/setup/validateSetup';

function extractCodexIds(text: string): string[] {
  const ids: string[] = [];
  const regex = /\[\[([^|\]]+)\|[^\]]+\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    ids.push(match[1]);
  }
  return ids;
}

describe('data integrity', () => {
  it('codex.json hợp lệ theo Zod schema và có tối thiểu 45 mục', () => {
    const parsed = CodexListSchema.safeParse(CODEX_LIST);
    expect(parsed.success).toBe(true);
    expect(CODEX_LIST.length).toBeGreaterThanOrEqual(45);
  });

  it('mọi liên kết [[codexId|...]] trong toàn bộ thể chế, chính sách và thẻ sự kiện đều tồn tại trong CODEX_MAP', () => {
    const allTexts = [
      ...STATE_STRUCTURES.map((i) => i.description),
      ...REGIMES.map((i) => i.description),
      ...ELECTORAL_SYSTEMS.map((i) => i.description),
      ...CONSTITUTIONAL_REVIEWS.map((i) => i.description),
      ...LEGAL_SYSTEMS.map((i) => i.description),
      ...GAME_MODES.map((i) => i.description),
      ...POLICIES.map((p) => p.description),
      ...ALL_EVENTS.flatMap((ev) => [
        ev.body,
        ...ev.options.map((o) => o.description),
        ...(ev.systemNotes ?? []).map((n) => n.text),
      ]),
    ];

    for (const text of allTexts) {
      for (const id of extractCodexIds(text)) {
        expect(CODEX_MAP[id], `Thiếu codex id: ${id}`).toBeDefined();
      }
    }
  });

  it('dữ liệu Phase 1-4 (policies, conflictMemos, dilemmas, crises, diplomacy, nations, orgs) đạt chuẩn', () => {
    expect(PolicyListSchema.safeParse(POLICIES).success).toBe(true);
    expect(POLICIES.length).toBe(30);

    expect(ConflictMemoListSchema.safeParse(CONFLICT_MEMOS).success).toBe(true);
    expect(CONFLICT_MEMOS.length).toBeGreaterThanOrEqual(6);

    expect(DilemmaListSchema.safeParse(DILEMMAS).success).toBe(true);
    expect(DILEMMAS.length).toBeGreaterThanOrEqual(20);

    expect(CrisisListSchema.safeParse(CRISES).success).toBe(true);
    expect(CRISES.length).toBe(5);

    expect(DiplomacyEventListSchema.safeParse(DIPLOMACY_EVENTS).success).toBe(true);
    expect(DIPLOMACY_EVENTS.length).toBeGreaterThanOrEqual(6);

    expect(NewbornEventListSchema.safeParse(NEWBORN_EVENTS).success).toBe(true);
    expect(NEWBORN_EVENTS.length).toBeGreaterThanOrEqual(8);

    expect(Phase6EventListSchema.safeParse(PHASE6_EVENTS).success).toBe(true);
    expect(PHASE6_EVENTS.length).toBe(6);

    expect(CabinetEventListSchema.safeParse(CABINET_EVENTS).success).toBe(true);
    expect(CABINET_EVENTS.length).toBeGreaterThanOrEqual(6);

    expect(MINISTER_POOL.length).toBeGreaterThanOrEqual(15);
    expect(MINISTER_POOL.length).toBeLessThanOrEqual(20);
    expect(LEGACY_ARCHETYPES.length).toBeGreaterThanOrEqual(12);
    expect(LEGACY_ARCHETYPES.length).toBeLessThanOrEqual(16);

    expect(NATIONS.length).toBe(6);
    expect(ORGANIZATIONS.length).toBeGreaterThanOrEqual(6);

    expect(HeadlinesDataSchema.safeParse(HEADLINES_DATA).success).toBe(true);
    expect(HEADLINES_DATA.templates.length).toBeGreaterThanOrEqual(12);
  });

  it('tất cả NationPresets đều hợp lệ qua validateSetup', () => {
    expect(NATION_PRESETS.length).toBe(4);
    for (const preset of NATION_PRESETS) {
      const res = validateSetup({ ...preset.setup, seed: 1234 });
      expect(res.valid, `Preset ${preset.id} không hợp lệ`).toBe(true);
    }
  });
});
