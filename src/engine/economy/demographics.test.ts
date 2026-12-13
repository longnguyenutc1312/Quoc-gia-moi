import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { tickDemographics } from '@/engine/economy/demographics';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/demographics — TFR, 3 nhóm tuổi, Dân số Vàng & Di cư', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 603 };

  it('trợ cấp khuyến sinh làm tăng TFR và cập nhật 3 nhóm tuổi', () => {
    const low = createInitialState(setup);
    low.macroLevers!.programSpending.natalBonus = 0;
    const resLow = tickDemographics(low);

    const high = createInitialState(setup);
    high.macroLevers!.programSpending.natalBonus = 0.05;
    const resHigh = tickDemographics(high);

    expect(resHigh.state.demographics!.tfr).toBeGreaterThan(resLow.state.demographics!.tfr);
  });

  it('nhận diện Thời kỳ Dân số Vàng (Dep_Ratio < 0.55) và cộng thưởng tăng trưởng GDP', () => {
    const state = createInitialState(setup);
    state.demographics!.young = 7;
    state.demographics!.working = 30;
    state.demographics!.elderly = 4;

    const res = tickDemographics(state);
    expect(res.depRatio).toBeLessThan(0.55);
    expect(res.stage).toBe('demographicDividend');
    expect(res.gdpGrowthDelta).toBe(1.5);
  });

  it('đồng bộ dòng di cư ròng (netMigration) sang state.population', () => {
    const open = createInitialState(setup);
    open.core.ruleOfLaw = 85;
    open.macro.inflation = 2;
    open.demographics!.immigrationPolicy = 1.0;
    const prevForeigners = open.population.foreigners.size;

    const res = tickDemographics(open);
    expect(res.netMigration).toBeGreaterThan(0);
    expect(res.state.population.foreigners.size).toBeGreaterThan(prevForeigners);
  });

  it('tăng tuổi nghỉ hưu > 60 gây sụt giảm Lòng dân & Công đoàn', () => {
    const state = createInitialState(setup);
    state.demographics!.retireAge = 65;
    const prevLabor = state.factions.labor.approval;

    const res = tickDemographics(state);
    expect(res.populationDelta).toBeLessThan(0);
    expect(res.state.factions.labor.approval).toBeLessThan(prevLabor);
  });
});
