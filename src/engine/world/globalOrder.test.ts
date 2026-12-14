import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import {
  getWorldOrderModifiers,
  resolveOrderFromTension,
  tickGlobalOrder,
} from './globalOrder';

describe('world/globalOrder', () => {
  it('áp dụng đúng trọng số cho 3 trạng thái World_Order', () => {
    const base = createInitialState({
      ...NATION_PRESETS[0].setup,
      multipolarEnabled: true,
      seed: 101,
    });

    base.globalOrder!.worldOrder = 'rulesBased';
    const rb = getWorldOrderModifiers(base);
    expect(rb.fdiRuleOfLawMult).toBe(1.5);
    expect(rb.militaryCostMult).toBe(1.2);
    expect(rb.unclosViolationMult).toBe(1.5);

    base.globalOrder!.worldOrder = 'anarchy';
    const an = getWorldOrderModifiers(base);
    expect(an.ruleOfLawDefenseMult).toBe(0.4);
    expect(an.eezViolationRiskMult).toBe(2.0);
    expect(an.coreTechValueMult).toBe(1.5);
  });

  it('phạt đi dây trung lập khi |Hegemon_A - Hegemon_B| < 20 trong COLD_WAR', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      multipolarEnabled: true,
      seed: 102,
    });
    state.globalOrder!.worldOrder = 'coldWar';
    state.diplomacy.nations['valeria'].relation = 30;
    state.diplomacy.nations['korsakov'].relation = 22;

    const next = tickGlobalOrder(state);
    expect(next.diplomacy.nations['valeria'].relation).toBe(28);
    expect(next.diplomacy.nations['korsakov'].relation).toBe(20);
  });

  it('thưởng viện trợ +3% GDP và cấm vận từ phe đối địch khi chọn phe (> 70) trong COLD_WAR', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      multipolarEnabled: true,
      seed: 103,
    });
    state.globalOrder!.worldOrder = 'coldWar';
    state.diplomacy.nations['valeria'].relation = 78;
    state.diplomacy.nations['korsakov'].relation = -10;
    const prevTreasury = state.resources.treasury;

    const next = tickGlobalOrder(state);
    expect(next.resources.treasury).toBeGreaterThan(prevTreasury);
    expect(next.diplomacy.sanctions.some((s) => s.from === 'korsakov')).toBe(true);
  });

  it('dịch chuyển Trật tự Thế giới theo ngưỡng căng thẳng khi hết chu kỳ', () => {
    expect(resolveOrderFromTension(20)).toBe('rulesBased');
    expect(resolveOrderFromTension(55)).toBe('coldWar');
    expect(resolveOrderFromTension(82)).toBe('anarchy');

    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      multipolarEnabled: true,
      seed: 104,
    });
    state.globalOrder!.worldOrder = 'rulesBased';
    state.globalOrder!.globalTension = 80;
    state.globalOrder!.nextShiftInTurns = 1;

    const next = tickGlobalOrder(state);
    expect(next.globalOrder?.worldOrder).toBe('anarchy');
  });
});
