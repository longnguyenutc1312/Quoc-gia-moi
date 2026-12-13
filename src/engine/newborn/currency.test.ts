import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { selectCurrencyRegime, tickCurrencyEffects, toggleGrayEconomy } from './currency';

function makeNewbornState(scenario: 'velvetDivorce' | 'ashesOfIndependence' | 'namelessIsland') {
  return createInitialState({
    ...NATION_PRESETS[0].setup,
    gameMode: 'newborn',
    scenario,
    victoryGoal: 'survival',
    seed: 77,
  });
}

describe('newborn/currency', () => {
  it('đô la hóa ổn định lạm phát và khóa quyền tự chủ tiền tệ', () => {
    const state = makeNewbornState('velvetDivorce');
    state.macro.inflation = 8.5;
    state.resources.politicalCapital = 20;

    const res = selectCurrencyRegime(state, 'dollarized');
    expect(res.ok).toBe(true);
    expect(res.state.economy.currency).toBe('dollarized');
    expect(res.state.economy.centralBankIndependent).toBe(true);
    expect(res.state.macro.inflation).toBeLessThanOrEqual(2.4);
  });

  it('phát hành đồng tiền mới khi ngân khố < 80 tỷ gây cú sốc 2 lượt', () => {
    const state = makeNewbornState('ashesOfIndependence');
    state.resources.treasury = 40;
    state.resources.politicalCapital = 20;

    const res = selectCurrencyRegime(state, 'newCurrency');
    expect(res.ok).toBe(true);
    expect(res.state.events.flags.newCurrencyShockTurns).toBe(2);

    const afterTick = tickCurrencyEffects(res.state);
    expect(afterTick.events.flags.newCurrencyShockTurns).toBe(1);
  });

  it('bật kinh tế xám tạo thêm thu ngân sách nhưng tăng tham nhũng', () => {
    const state = makeNewbornState('namelessIsland');
    state.resources.politicalCapital = 20;
    const toggled = toggleGrayEconomy(state);
    expect(toggled.ok).toBe(true);
    expect(toggled.state.events.flags.grayEconomyActive).toBe(true);

    const beforeTreasury = toggled.state.resources.treasury;
    const beforeCorruption = toggled.state.macro.corruption;
    const ticked = tickCurrencyEffects(toggled.state);
    expect(ticked.resources.treasury).toBeGreaterThan(beforeTreasury);
    expect(ticked.macro.corruption).toBeGreaterThan(beforeCorruption);
  });
});
