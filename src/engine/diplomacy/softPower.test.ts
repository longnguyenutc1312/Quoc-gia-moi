import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { setSoftPowerProgram, tickSoftPower, toggleAntiCoercionInstrument } from './softPower';
import { imposeSanction, tickSanctions } from './sanctions';

describe('quyền lực mềm và ACI', () => {
  it('chặn Hallyu khi kiểm duyệt đạt 40%', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 71 });
    state.media.censorship = 40;
    const result = setSoftPowerProgram(state, 'hallyu');
    expect(result.ok).toBe(false);
    expect(result.state.diplomacy.softPowerProgram).toBeNull();
  });

  it('Hallyu tạo +1 vị thế và +0,5% thu ngân sách mỗi quý khi hệ sinh thái mở', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 72 });
    state.resources.politicalCapital = 30;
    state.media.censorship = 0;
    state.economy.annualRevenueBaseline = 1000;
    state.resources.treasury = 50;
    const launch = setSoftPowerProgram(state, 'hallyu');
    expect(launch.ok).toBe(true);
    const tick = tickSoftPower(launch.state);
    expect(tick.core.diplomacy).toBe(launch.state.core.diplomacy + 1);
    expect(tick.resources.treasury).toBe(55);
  });

  it('Cool Japan tăng +4 vị thế, duy trì 0,4% thu ngân sách và có leakage theo tham nhũng', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 73 });
    state.resources.politicalCapital = 30;
    state.economy.annualRevenueBaseline = 1000;
    state.resources.treasury = 100;
    state.macro.corruption = 50;
    const launch = setSoftPowerProgram(state, 'coolJapan');
    expect(launch.state.core.diplomacy).toBe(state.core.diplomacy + 4);
    const tick = tickSoftPower(launch.state);
    const upkeep = launch.state.economy.annualRevenueBaseline * 0.004;
    const leakage = upkeep * (launch.state.macro.corruption / 100);
    expect(tick.resources.treasury).toBe(100 - upkeep - leakage);
  });

  it('ACI giảm đúng 30% thiệt hại cấm vận kinh tế, không tác động cấm vận mục tiêu', () => {
    const initial = createInitialState({ ...NATION_PRESETS[0].setup, seed: 74 });
    const base = imposeSanction(initial, 'valeria', 'economic', 2);
    const normal = tickSanctions(base);
    const activated = toggleAntiCoercionInstrument({ ...base, resources: { ...base.resources, politicalCapital: 20 } });
    expect(activated.ok).toBe(true);
    const protectedState = tickSanctions(activated.state);
    expect(protectedState.macro.investmentSafety).toBeCloseTo(
      initial.macro.investmentSafety - (initial.macro.investmentSafety - normal.macro.investmentSafety) * 0.7,
      1,
    );

    const targeted = imposeSanction(initial, 'valeria', 'targeted', 2);
    const targetedNormal = tickSanctions(targeted);
    const targetedAci = tickSanctions({ ...targeted, diplomacy: { ...targeted.diplomacy, antiCoercionInstrument: true } });
    expect(targetedAci.security.military.loyalty).toBe(targetedNormal.security.military.loyalty);
  });
});
