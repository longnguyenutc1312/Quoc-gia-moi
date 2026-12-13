import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { tickResourcesClimate } from '@/engine/economy/resourcesClimate';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/resourcesClimate — Bệnh Hà Lan, Năng lượng, CBAM & Thiên tai', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 604 };

  it('kích hoạt Bệnh Hà Lan khi Res_Rev / GDP quý > 15%', () => {
    const state = createInitialState(setup);
    state.macro.gdp = 200; // GDP quý = 50 -> 15% = 7.5
    state.resourcesClimate!.resStock = 80;
    state.resourcesClimate!.resExploit = 1.0; // extracted = 2.5 -> rev = 10 > 7.5
    const prevE = state.macroLevers!.exchangeRate;
    const prevC = state.macro.corruption;

    const res = tickResourcesClimate(state);
    expect(res.dutchDiseaseActive).toBe(true);
    expect(res.dutchDiseaseTechPenalty).toBeLessThan(0);
    expect(res.state.macroLevers!.exchangeRate).toBeGreaterThan(prevE);
    expect(res.state.macro.corruption).toBeGreaterThan(prevC);
  });

  it('thiếu hụt năng lượng (Energy_Gap > 0) làm giảm tăng trưởng GDP', () => {
    const state = createInitialState(setup);
    state.resourcesClimate!.energyMix = 'nuclear';
    state.resourcesClimate!.nuclearBuildTurnsLeft = 4; // đang xây -> cung thấp
    state.resourcesClimate!.energyImport = 0;

    const res = tickResourcesClimate(state);
    expect(res.energyGap).toBeGreaterThan(0);
    expect(res.energyGdpPenalty).toBeLessThan(0);
    expect(res.state.resourcesClimate!.nuclearBuildTurnsLeft).toBe(3);
  });

  it('áp thuế Carbon CBAM khi Green_Ratio < 30% và có FTA/WTO', () => {
    const state = createInitialState(setup);
    state.resourcesClimate!.greenRatio = 15;
    state.resourcesClimate!.energyMix = 'fossil';
    state.diplomacy.organizations.wto = { id: 'wto', status: 'member' };

    const res = tickResourcesClimate(state);
    expect(res.cbamActive).toBe(true);
    expect(res.cbamPenalty).toBeGreaterThan(0);
  });
});
