import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { appeaseFaction, updateFactions } from '@/engine/factions';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('factions — 6 Nhóm lợi ích & Đòn trừng phạt', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 55 };

  it('kích hoạt đòn trừng phạt khi phe có approval < 25 và power > 60', () => {
    const state = createInitialState(setup);
    state.factions.oligarchs.approval = 20;
    state.factions.oligarchs.power = 75;
    state.factions.oligarchs.punishmentCooldown = 0;

    const next = updateFactions(state, {
      military: 0,
      bureaucracy: 0,
      oligarchs: -2,
      labor: 0,
      middleClass: 0,
      international: 0,
    });

    expect(next.factions.oligarchs.punishmentCooldown).toBeGreaterThan(0);
    expect(next.macro.investmentSafety).toBeLessThan(state.macro.investmentSafety);
  });

  it('nhượng bộ xoa dịu tăng độ hài lòng của nhóm lợi ích', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 30;
    state.resources.treasury = 100;
    state.factions.labor.approval = 30;

    const res = appeaseFaction(state, 'labor');
    expect(res.error).toBeUndefined();
    expect(res.state.factions.labor.approval).toBe(44);
  });
});
