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

  it('từ chối dữ liệu save từ phiên bản tương lai', () => {
    const res = migrateSaveData({ version: CURRENT_SAVE_VERSION + 5 });
    expect(res.ok).toBe(false);
  });
});
