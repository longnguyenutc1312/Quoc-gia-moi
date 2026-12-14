import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { imposeSanction, tickSanctions } from '@/engine/diplomacy/sanctions';
import { tickIndustrial } from '@/engine/economy/industrial';
import { applyUnicornAction, computeUnicornMacroImpact, ensureUnicornCompanies } from '@/engine/economy/unicorns';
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

  it('hệ sinh thái Kỳ lân đóng góp thuế, Core_Tech, Vị thế QT và hỗ trợ Trợ vốn / Thuế siêu LN / Chống độc quyền', () => {
    const state = createInitialState(setup);
    state.resources.treasury = 40;
    const companies = ensureUnicornCompanies(state.industrial!);
    expect(companies.length).toBeGreaterThanOrEqual(1);
    const firstId = companies[0].id;

    const sub = applyUnicornAction(state, firstId, 'subsidize');
    expect(sub.ok).toBe(true);
    expect(sub.state!.industrial!.unicornCompanies![0].valuation).toBeGreaterThan(companies[0].valuation);
    expect(sub.state!.industrial!.coreTech).toBeGreaterThan(state.industrial!.coreTech);

    const tax = applyUnicornAction(sub.state!, firstId, 'windfallTax');
    expect(tax.ok).toBe(true);
    expect(tax.state!.resources.treasury).toBeGreaterThan(sub.state!.resources.treasury);
    expect(tax.state!.industrial!.unicornCompanies![0].satisfaction).toBeLessThan(
      sub.state!.industrial!.unicornCompanies![0].satisfaction,
    );

    const split = applyUnicornAction(tax.state!, firstId, 'antitrustSplit');
    expect(split.ok).toBe(true);
    expect(split.state!.macro.gini!).toBeLessThan(tax.state!.macro.gini!);
    expect(split.state!.factions.oligarchs.power).toBeLessThan(tax.state!.factions.oligarchs.power);

    const impact = computeUnicornMacroImpact(sub.state!.industrial!.unicornCompanies!);
    expect(impact.taxBonus).toBeGreaterThan(0);
    expect(impact.coreTechBonus).toBeGreaterThan(0);
    expect(impact.diplomacyDelta).toBeGreaterThan(0);
    expect(impact.brainDrainMult).toBeLessThan(1);
  });

  it('chính sách AI tác động lên năng suất, lao động và FDI; Solow chỉ mở sau Core Tech 60 và đủ độ trễ', () => {
    const laissez = createInitialState(setup);
    laissez.industrial!.aiRegulation = 'laissezFaire';
    laissez.industrial!.aiLaborPolicy = 'none';
    laissez.industrial!.coreTech = 65;
    laissez.macro.unemployment = 0.16;
    laissez.calendar.turn = 16;
    const laissezTick = tickIndustrial(laissez);

    const strict = createInitialState(setup);
    strict.industrial!.aiRegulation = 'strictEu';
    strict.industrial!.aiLaborPolicy = 'reskilling';
    strict.industrial!.coreTech = 65;
    strict.macro.unemployment = 0.16;
    strict.calendar.turn = 16;
    const strictTick = tickIndustrial(strict);
    expect(laissezTick.fdiAttract).toBeGreaterThan(strictTick.fdiAttract);
    expect(laissezTick.state.macro.unemployment).toBeGreaterThan(strictTick.state.macro.unemployment!);
    expect(laissezTick.state.bureaucracy.efficiency).toBeGreaterThan(laissez.bureaucracy.efficiency);

    const early = createInitialState(setup);
    early.industrial!.coreTech = 65;
    early.calendar.turn = 2;
    const earlyTick = tickIndustrial(early);
    expect(earlyTick.state.bureaucracy.efficiency).toBe(early.bureaucracy.efficiency);
  });
});
