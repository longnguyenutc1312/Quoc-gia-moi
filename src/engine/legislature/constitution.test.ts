import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { amendConstitution, toggleStateOfEmergency } from '@/engine/legislature/constitution';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('legislature/constitution — Tình trạng khẩn cấp & Sửa Hiến pháp', () => {
  it('bật Tình trạng khẩn cấp làm giảm Pháp quyền nhưng tăng Ổn định', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      regime: 'oneParty',
      electoralSystem: 'none',
      seed: 21,
    });
    state.resources.politicalCapital = 40;
    const res = toggleStateOfEmergency(state, true);
    expect(res.error).toBeUndefined();
    expect(res.state.judiciary.emergencyActive).toBe(true);
    expect(res.state.core.ruleOfLaw).toBeLessThan(state.core.ruleOfLaw);
    expect(res.state.macro.stability).toBeGreaterThan(state.macro.stability);
  });

  it('sửa Hiến pháp bãi bỏ giới hạn nhiệm kỳ khi đủ đa số 2/3', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      regime: 'presidential',
      seed: 21,
    });
    state.resources.politicalCapital = 60;
    state.legislature.parliament.parties[0].seats = 72;

    const res = amendConstitution(state, 'removeTermLimit');
    expect(res.error).toBeUndefined();
    expect(res.state.legislature.termLimitRemoved).toBe(true);
    expect(res.state.legislature.termLimit).toBeNull();
  });
});
