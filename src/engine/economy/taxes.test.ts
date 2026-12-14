import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { calculateTaxRevenue, lafferFactor } from '@/engine/economy/taxes';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/taxes — Đường cong Laffer', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 42 };
  const derived = computeDerivedModifiers(setup);

  it('đạt đỉnh thu thuế tại ~40% và giảm mạnh khi vượt 40%', () => {
    const f25 = lafferFactor(0.25);
    const f40 = lafferFactor(0.4);
    const f50 = lafferFactor(0.5);
    const f65 = lafferFactor(0.65);

    expect(f40).toBeGreaterThan(f25);
    expect(f50).toBeLessThan(f40);
    expect(f65).toBeLessThan(f50);
  });

  it('kích hoạt Chảy máu vốn khi thuế DN > 38% trừ khi có Trung tâm Tài chính Quốc tế', () => {
    const state = createInitialState(setup);
    state.economy.taxes.corporate = 0.45;
    const highTaxRes = calculateTaxRevenue(state, derived);
    expect(highTaxRes.capitalFlight).toBe(true);
    expect(highTaxRes.lafferLoss).toBeGreaterThan(0);

    state.policies.enacted['fin_b1_t3'] = {
      id: 'fin_b1_t3',
      enactedTurn: 1,
      strength: 1,
      lagRemaining: 0,
      active: true,
    };
    const immuneRes = calculateTaxRevenue(state, derived);
    expect(immuneRes.capitalFlight).toBe(false);
  });

  it('giảm 20% tổng thu thuế khi công dân hài lòng < 25% (Vỡ Khế ước)', () => {
    const baseState = createInitialState(setup);
    const normalRes = calculateTaxRevenue(baseState, derived);

    const breachState = createInitialState(setup);
    breachState.population.citizens.satisfaction = 20;
    const breachRes = calculateTaxRevenue(breachState, derived);

    expect(breachRes.socialContractPenalty).toBe(true);
    expect(breachRes.totalRevenue).toBeLessThan(normalRes.totalRevenue * 0.85);
  });

  it('shadow economy erodes revenue; global minimum raises low corporate-rate revenue', () => {
    const state = createInitialState(setup);
    state.economy.shadowEconomy = 0;
    const formal = calculateTaxRevenue(state, derived);
    state.economy.shadowEconomy = 70;
    const shadow = calculateTaxRevenue(state, derived);
    expect(shadow.totalRevenue).toBeLessThan(formal.totalRevenue);

    state.economy.shadowEconomy = 0;
    state.economy.taxes.corporate = 0.1;
    const withoutFloor = calculateTaxRevenue(state, derived);
    state.economy.globalMinTax = 'qdmttOnly';
    const withFloor = calculateTaxRevenue(state, derived);
    expect(withFloor.revenue.corporate).toBeGreaterThan(withoutFloor.revenue.corporate);
    state.economy.globalMinTax = 'qdmttSbsQti';
    const withSafeHarbour = calculateTaxRevenue(state, derived);
    expect(withSafeHarbour.revenue.corporate).toBeCloseTo(withFloor.revenue.corporate, 2);
    state.economy.globalMinTax = 'none';
    const noMinimum = calculateTaxRevenue(state, derived);
    expect(noMinimum.revenue.corporate).toBeCloseTo(withoutFloor.revenue.corporate, 2);
  });
});
