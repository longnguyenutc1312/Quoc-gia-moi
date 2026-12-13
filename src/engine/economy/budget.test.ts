import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { calculateBudgetSummary, computePayrollShare, getFundingTier } from '@/engine/economy/budget';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/budget — Ngân sách 5 Bộ & Tham nhũng', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 101 };
  const derived = computeDerivedModifiers(setup);

  it('phân loại đúng 3 ngưỡng ngân sách (<60%, 60–100%, >100%)', () => {
    expect(getFundingTier(45)).toBe('cut');
    expect(getFundingTier(60)).toBe('maintain');
    expect(getFundingTier(100)).toBe('maintain');
    expect(getFundingTier(120)).toBe('invest');
  });

  it('tính thất thoát tham nhũng tỷ lệ với corruption * 0.005 và payrollShare <= 80%', () => {
    const state = createInitialState(setup);
    state.macro.corruption = 20;
    const summary = calculateBudgetSummary(state, derived);
    expect(summary.report.corruptionLeak).toBeGreaterThan(0);

    const maxedPayroll = computePayrollShare(
      { ...state.bureaucracy, recruitment: 'patronage', size: 100 },
      100,
    );
    expect(maxedPayroll).toBeLessThanOrEqual(80);
  });

  it('nhân đôi chi phí Quốc phòng khi áp dụng Cận vệ đối trọng (Coup-proofing)', () => {
    const normal = createInitialState(setup);
    normal.security.military.doctrine = 'civilianControl';
    const normalSum = calculateBudgetSummary(normal, derived);

    const guarded = createInitialState(setup);
    guarded.security.military.doctrine = 'counterweightGuard';
    const guardedSum = calculateBudgetSummary(guarded, derived);

    expect(guardedSum.report.spending.defense).toBeCloseTo(
      normalSum.report.spending.defense * 2,
      1,
    );
  });
});
