import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { imposeSanction, negotiateSanctionRelief, tickSanctions } from '@/engine/diplomacy/sanctions';

describe('sanctions engine', () => {
  it('áp đặt cấm vận SWIFT gây sụt giảm tăng trưởng và tăng lạm phát, có thể đàm phán gỡ bỏ', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 55 });
    const beforeGrowth = state.macro.gdpGrowth;
    const beforeInf = state.macro.inflation;

    const sanctioned = imposeSanction(state, 'valeria', 'swiftCutoff', 3);
    expect(sanctioned.diplomacy.sanctions.length).toBe(1);

    const ticked = tickSanctions(sanctioned);
    expect(ticked.macro.gdpGrowth).toBeLessThan(beforeGrowth);
    expect(ticked.macro.inflation).toBeGreaterThan(beforeInf);
    expect(ticked.diplomacy.sanctions[0].turnsLeft).toBe(2);

    const relief = negotiateSanctionRelief(ticked, ticked.diplomacy.sanctions[0].id);
    expect(relief.ok).toBe(true);
    expect(relief.state.diplomacy.sanctions.length).toBe(0);
  });

  it('CBDC giám sát giảm 25% tác động tài chính của cấm vận SWIFT', () => {
    const standard = imposeSanction(createInitialState({ ...NATION_PRESETS[0].setup, seed: 56 }), 'valeria', 'swiftCutoff', 3);
    const protectedState = structuredClone(standard);
    protectedState.economy.digitalCurrency = 'surveillanceCbdc';
    const baselineGrowth = standard.macro.gdpGrowth;
    const standardTick = tickSanctions(standard);
    const protectedTick = tickSanctions(protectedState);
    expect(baselineGrowth - protectedTick.macro.gdpGrowth).toBeCloseTo((baselineGrowth - standardTick.macro.gdpGrowth) * 0.75, 0);
  });
});
