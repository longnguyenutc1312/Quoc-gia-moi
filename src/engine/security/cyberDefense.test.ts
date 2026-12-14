import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { mitigateCyberImpact, tickCyberDefense, toggleCyberDefense } from './cyberDefense';

describe('phòng thủ mạng', () => {
  it('đầu tư duy trì phòng thủ, giảm 25% tác động mạng, tăng resilience và độ chính xác tin báo', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 75 });
    state.resources.politicalCapital = 20;
    state.resources.treasury = 100;
    state.resources.intelAccuracy = 60;
    state.economy.annualRevenueBaseline = 1000;
    const launch = toggleCyberDefense(state);
    expect(launch.ok).toBe(true);
    expect(mitigateCyberImpact(launch.state, 20)).toBe(15);
    const tick = tickCyberDefense(launch.state);
    expect(tick.security.cyberResilience).toBe(1);
    expect(tick.resources.intelAccuracy).toBe(61);
    expect(tick.resources.treasury).toBe(97.5);
  });
});
