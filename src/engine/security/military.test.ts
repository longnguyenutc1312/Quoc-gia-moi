import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { calculateBudgetSummary } from '@/engine/economy/budget';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';
import { getEffectiveCombatPower, setMilitaryDoctrine } from '@/engine/security/military';

describe('military & coup-proofing paradox', () => {
  it('Nghịch lý Coup-proofing giảm 40% sức chiến đấu thực tế và nhân đôi chi phí Quốc phòng', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 7 });
    const derived = computeDerivedModifiers(state.setup);

    // Đảm bảo bắt đầu ở civilianControl
    const civRes =
      state.security.military.doctrine === 'civilianControl'
        ? { ok: true, state }
        : setMilitaryDoctrine(state, 'civilianControl');
    expect(civRes.ok).toBe(true);

    const civCombat = getEffectiveCombatPower(civRes.state.security.military);
    const civBudget = calculateBudgetSummary(civRes.state, derived).report.spending.defense;

    const cpRes = setMilitaryDoctrine(civRes.state, 'counterweightGuard');
    expect(cpRes.ok).toBe(true);

    const cpCombat = getEffectiveCombatPower(cpRes.state.security.military);
    const cpBudget = calculateBudgetSummary(cpRes.state, derived).report.spending.defense;

    expect(cpCombat).toBeCloseTo(civCombat * 0.6, 1);
    expect(cpBudget).toBeCloseTo(civBudget * 2, 1);
  });
});
