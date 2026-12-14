import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { tickResourcesClimate } from '@/engine/economy/resourcesClimate';
import { emergencySovereignWealthWithdrawal } from '@/engine/economy/resourcesClimate';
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

  it('Quỹ Tài sản Quốc gia tích lũy 60% doanh thu, sinh lời, rót 3% năm và giảm Bệnh Hà Lan', () => {
    const state = createInitialState(setup);
    state.macro.gdp = 200;
    state.resourcesClimate!.resStock = 80;
    state.resourcesClimate!.resExploit = 1;
    state.resourcesClimate!.swfActive = true;
    state.resourcesClimate!.swfBalance = 100;
    const oldTreasury = state.resources.treasury;
    const result = tickResourcesClimate(state);
    // resRevenue is 10, 6 is saved; 1.2% return then 0.75% quarterly distribution.
    expect(result.state.resourcesClimate!.swfBalance).toBeCloseTo(107.2, 1);
    expect(result.resRevenue).toBe(4);
    expect(result.dutchDiseaseActive).toBe(true);
    expect(result.dutchDiseaseTechPenalty).toBeCloseTo(-0.24);
    expect(result.state.macro.corruption).toBeLessThan(state.macro.corruption + 1.5);
    expect(result.state.resources.treasury).toBeGreaterThan(oldTreasury);
  });

  it('migrates SWF optional fields safely and emergency withdrawal penalizes institutions', async () => {
    const { migrateSaveData } = await import('@/engine/save/migrations');
    const state = createInitialState(setup);
    state.resourcesClimate!.swfActive = true;
    state.resourcesClimate!.swfBalance = 80;
    state.resources.treasury = 0;
    const ruleBefore = state.core.ruleOfLaw;
    const intlBefore = state.core.diplomacy;
    const result = emergencySovereignWealthWithdrawal(state);
    expect(result.ok).toBe(true);
    const after = result.state;
    expect(after.resourcesClimate!.swfBalance).toBe(60);
    expect(after.resourcesClimate!.swfRuleBroken).toBe(true);
    expect(after.resources.treasury).toBe(20);
    expect(after.core.ruleOfLaw).toBeLessThan(ruleBefore);
    expect(after.core.diplomacy).toBeLessThan(intlBefore);
    expect(after.macro.inflation).toBeGreaterThan(state.macro.inflation);

    const oldSave = structuredClone(state) as any;
    delete oldSave.resourcesClimate.swfActive;
    delete oldSave.resourcesClimate.swfBalance;
    delete oldSave.resourcesClimate.swfRuleBroken;
    delete oldSave.events.scheduledEvents;
    const migrated = migrateSaveData(oldSave);
    expect(migrated.ok).toBe(true);
    expect(migrated.state?.resourcesClimate?.swfActive).toBe(false);
    expect(migrated.state?.resourcesClimate?.swfBalance).toBe(0);
    expect(migrated.state?.events.scheduledEvents).toEqual([]);
  });

  it('tăng cầu điện khi quy mô tính toán AI cao nhưng không áp dụng cho công nghệ thấp', () => {
    const base = createInitialState(setup);
    base.industrial!.coreTech = 70;
    const compute = tickResourcesClimate(base);
    const baseline = createInitialState(setup);
    baseline.industrial!.coreTech = 20;
    const ordinary = tickResourcesClimate(baseline);
    expect(compute.state.resourcesClimate!.energyDemand).toBeGreaterThan(ordinary.state.resourcesClimate!.energyDemand);
  });

  it('tiền mã hóa làm tăng lạm phát biến động khi nợ công vượt 80% GDP', async () => {
    const { computeNextInflation } = await import('@/engine/economy/inflation');
    const stable = createInitialState(setup);
    stable.macro.publicDebt = stable.macro.gdp * 0.9;
    const crypto = structuredClone(stable);
    crypto.economy.digitalCurrency = 'cryptoFriendly';
    expect(computeNextInflation(crypto).inflation).toBeGreaterThan(computeNextInflation(stable).inflation);
    crypto.macro.publicDebt = crypto.macro.gdp * 0.5;
    const lowerDebt = computeNextInflation(crypto).inflation;
    const stableLowerDebt = structuredClone(crypto);
    stableLowerDebt.economy.digitalCurrency = 'none';
    expect(lowerDebt).toBe(computeNextInflation(stableLowerDebt).inflation);
  });
});
