import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { computeAuditScorecard, tickMacroExtended } from '@/engine/economy/macroExtended';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/macroExtended — PPP, Okun, Gini, Đình lạm & Kiểm toán', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 601 };

  it('phá giá tiền tệ (E < 1) bào mòn GDP PPP so với trường hợp tỷ giá mạnh', () => {
    const base = createInitialState(setup);
    const prevGdp = base.macro.gdp;
    const prevPpp = base.macro.gdpPpp!;

    const devalued = structuredClone(base);
    devalued.macroLevers!.exchangeRate = 0.8;
    const resDev = tickMacroExtended(devalued, prevGdp, prevPpp);

    const neutral = structuredClone(base);
    neutral.macroLevers!.exchangeRate = 1.0;
    const resNeu = tickMacroExtended(neutral, prevGdp, prevPpp);

    expect(resDev.gdpPpp).toBeLessThan(resNeu.gdpPpp);
  });

  it('Định luật Okun: tăng trưởng âm làm tỷ lệ thất nghiệp tăng', () => {
    const state = createInitialState(setup);
    const prevU = state.macro.unemployment!;
    state.macro.gdpGrowth = -5;

    const res = tickMacroExtended(state, state.macro.gdp, state.macro.gdpPpp!);
    expect(res.unemployment).toBeGreaterThan(prevU);
  });

  it('Gini vượt ngưỡng 50 gây bất mãn Công đoàn và tăng phân cực', () => {
    const state = createInitialState(setup);
    state.macro.gini = 52;
    const prevLabor = state.factions.labor.approval;
    const prevPol = state.macro.polarization;

    const res = tickMacroExtended(state, state.macro.gdp, state.macro.gdpPpp!);
    expect(res.inequalityUnrest).toBe(true);
    expect(res.state.factions.labor.approval).toBeLessThan(prevLabor);
    expect(res.state.macro.polarization).toBeGreaterThan(prevPol);
  });

  it('phát hiện Đình lạm khi GDP âm, lạm phát >= 8% và thất nghiệp >= 10%', () => {
    const state = createInitialState(setup);
    state.macro.gdpGrowth = -3;
    state.macro.inflation = 12;
    state.macro.unemployment = 0.14;

    const res = tickMacroExtended(state, state.macro.gdp, state.macro.gdpPpp!);
    expect(res.stagflation).toBe(true);
    expect(res.state.macro.stagflation).toBe(true);
  });

  it('computeAuditScorecard trả về đủ 5 hạng mục đối chiếu và xếp hạng hợp lệ', () => {
    const state = createInitialState(setup);
    const scorecard = computeAuditScorecard(state);
    expect(scorecard.rows).toHaveLength(5);
    expect(scorecard.score).toBeGreaterThanOrEqual(0);
    expect(scorecard.score).toBeLessThanOrEqual(100);
    expect(['S', 'A', 'B', 'C', 'D']).toContain(scorecard.grade);
  });
});
