import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { imposeSanction, tickSanctions } from '@/engine/diplomacy/sanctions';
import { tickIndustrial } from '@/engine/economy/industrial';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/industrial — FDI, Kỳ lân, Công nghệ lõi & Lá chắn Silicon', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 602 };

  it('thu hút FDI khi Pháp quyền cao và thuế DN cạnh tranh, rút chạy khi môi trường xấu', () => {
    const good = createInitialState(setup);
    good.core.ruleOfLaw = 85;
    good.economy.taxes.corporate = 0.15;
    good.bureaucracy.redTape = 15;
    const resGood = tickIndustrial(good);
    expect(resGood.fdiAttract).toBeGreaterThan(0);
    expect(resGood.deltaFdi).toBeGreaterThan(0);

    const bad = createInitialState(setup);
    bad.core.ruleOfLaw = 15;
    bad.economy.taxes.corporate = 0.45;
    bad.bureaucracy.redTape = 80;
    bad.macro.inflation = 25;
    const resBad = tickIndustrial(bad);
    expect(resBad.fdiAttract).toBeLessThan(0);
    expect(resBad.deltaFdi).toBeLessThan(0);
  });

  it('đầu tư R&D mạnh giúp tích lũy Core_Tech và kích hoạt Lá chắn Silicon tại >= 75', () => {
    const state = createInitialState(setup);
    state.industrial!.coreTech = 74;
    state.industrial!.siliconShieldActive = false;
    state.macroLevers!.programSpending.rd = 0.05;
    state.industrial!.fdiStock = 180;
    const prevDip = state.core.diplomacy;

    const res = tickIndustrial(state);
    expect(res.state.industrial!.coreTech).toBeGreaterThanOrEqual(75);
    expect(res.state.industrial!.siliconShieldActive).toBe(true);
    expect(res.siliconShieldJustActivated).toBe(true);
    expect(res.state.core.diplomacy).toBeGreaterThanOrEqual(Math.min(100, prevDip + 25));
  });

  it('Lá chắn Silicon giảm 60% thiệt hại cấm vận trong tickSanctions', () => {
    const noShield = imposeSanction(createInitialState(setup), 'valeria', 'economic', 4);
    noShield.industrial!.siliconShieldActive = false;
    const baseGrowth = noShield.macro.gdpGrowth;
    const afterNoShield = tickSanctions(noShield);

    const withShield = imposeSanction(createInitialState(setup), 'valeria', 'economic', 4);
    withShield.industrial!.siliconShieldActive = true;
    const afterWithShield = tickSanctions(withShield);

    const lossNoShield = baseGrowth - afterNoShield.macro.gdpGrowth;
    const lossWithShield = baseGrowth - afterWithShield.macro.gdpGrowth;
    expect(lossWithShield).toBeCloseTo(lossNoShield * 0.4, 1);
  });
});
