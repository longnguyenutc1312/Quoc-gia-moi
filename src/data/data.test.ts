import { describe, expect, it } from 'vitest';
import {
  CODEX_LIST,
  CODEX_MAP,
  CONFLICT_MEMOS,
  CONSTITUTIONAL_REVIEWS,
  ELECTORAL_SYSTEMS,
  GAME_MODES,
  HEADLINES_DATA,
  LEGAL_SYSTEMS,
  NATION_PRESETS,
  POLICIES,
  REGIMES,
  STATE_STRUCTURES,
} from '@/data';
import {
  CodexListSchema,
  ConflictMemoListSchema,
  HeadlinesDataSchema,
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
  it('codex.json hợp lệ theo Zod schema và có tối thiểu 25 mục', () => {
    const parsed = CodexListSchema.safeParse(CODEX_LIST);
    expect(parsed.success).toBe(true);
    expect(CODEX_LIST.length).toBeGreaterThanOrEqual(25);
  });

  it('mọi liên kết [[codexId|...]] trong dữ liệu thể chế đều tồn tại trong CODEX_MAP', () => {
    const allTexts = [
      ...STATE_STRUCTURES.map((i) => i.description),
      ...REGIMES.map((i) => i.description),
      ...ELECTORAL_SYSTEMS.map((i) => i.description),
      ...CONSTITUTIONAL_REVIEWS.map((i) => i.description),
      ...LEGAL_SYSTEMS.map((i) => i.description),
      ...GAME_MODES.map((i) => i.description),
      ...POLICIES.map((p) => p.description),
      ...CONFLICT_MEMOS.map((m) => m.body),
    ];

    for (const text of allTexts) {
      for (const id of extractCodexIds(text)) {
        expect(CODEX_MAP[id], `Thiếu codex id: ${id}`).toBeDefined();
      }
    }
  });

  it('policies.json có đủ 30 chính sách hợp lệ qua Zod và conflictMemos.json có >= 6 tờ trình', () => {
    const policyParsed = PolicyListSchema.safeParse(POLICIES);
    expect(policyParsed.success).toBe(true);
    expect(POLICIES.length).toBe(30);

    const memoParsed = ConflictMemoListSchema.safeParse(CONFLICT_MEMOS);
    expect(memoParsed.success).toBe(true);
    expect(CONFLICT_MEMOS.length).toBeGreaterThanOrEqual(6);

    const headlinesParsed = HeadlinesDataSchema.safeParse(HEADLINES_DATA);
    expect(headlinesParsed.success).toBe(true);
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
