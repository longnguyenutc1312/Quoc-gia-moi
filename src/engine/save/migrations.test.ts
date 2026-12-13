import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { CURRENT_SAVE_VERSION, migrateSaveData } from './migrations';

describe('save/migrations', () => {
  it('nâng cấp an toàn file save v1 thiếu trường mới lên v2', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 321 });
    const legacy = structuredClone(state) as unknown as Record<string, unknown>;
    legacy.version = 1;
    delete legacy.newborn;
    delete (legacy.calendar as Record<string, unknown>).endlessMode;
    delete (legacy.events as Record<string, unknown>).activeCrises;

    const res = migrateSaveData(legacy);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(1);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.newborn).toBeNull();
    expect(res.state?.calendar.endlessMode).toBe(false);
    expect(res.state?.events.activeCrises).toEqual([]);
  });

  it('nâng cấp save Phase 5 (v2) lên Phase 6 (v3) và tự điền đủ 4 slice mới', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 456 });
    const v2 = structuredClone(state) as unknown as Record<string, unknown>;
    v2.version = 2;
    delete v2.macroLevers;
    delete v2.industrial;
    delete v2.demographics;
    delete v2.resourcesClimate;
    const macro = v2.macro as Record<string, unknown>;
    delete macro.gdpPpp;
    delete macro.unemployment;
    delete macro.gini;

    const res = migrateSaveData(v2);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(2);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.macro.gdpPpp).toBeGreaterThan(0);
    expect(res.state?.macroLevers?.interestRate).toBe(0.05);
    expect(res.state?.industrial?.coreTech).toBeGreaterThan(0);
    expect(res.state?.demographics?.working).toBeGreaterThan(0);
    expect(res.state?.resourcesClimate?.resStock).toBeGreaterThan(0);
  });

  it('nâng cấp save Phase 6 (v3) lên Phase 7 (v4) và tự bổ sung Nội các 5 Bộ trưởng hợp lệ', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 789 });
    const v3 = structuredClone(state) as unknown as Record<string, unknown>;
    v3.version = 3;
    delete v3.cabinet;

    const res = migrateSaveData(v3);
    expect(res.ok).toBe(true);
    expect(res.migratedFrom).toBe(3);
    expect(res.state?.version).toBe(CURRENT_SAVE_VERSION);
    expect(res.state?.cabinet?.ministers.finance).toBeDefined();
    expect(res.state?.cabinet?.ministers.interior).toBeDefined();
    expect(res.state?.cabinet?.ministers.defense).toBeDefined();
    expect(res.state?.cabinet?.ministers.justice).toBeDefined();
    expect(res.state?.cabinet?.ministers.foreign).toBeDefined();
  });

  it('từ chối dữ liệu save từ phiên bản tương lai', () => {
    const res = migrateSaveData({ version: CURRENT_SAVE_VERSION + 5 });
    expect(res.ok).toBe(false);
  });
});
