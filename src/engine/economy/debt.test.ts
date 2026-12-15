import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import {
  canPrintMoney,
  evaluateCreditRating,
  executePrintMoney,
  getAnnualInterestRate,
} from '@/engine/economy/debt';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('economy/debt — Nợ công, Tín nhiệm & In tiền', () => {
  it('hạ hạng tín nhiệm và tăng lãi suất khi nợ công cao & thâm hụt kéo dài', () => {
    const goodRating = evaluateCreditRating(0.25, 0, 2.5, 80);
    const badRating = evaluateCreditRating(1.3, 3, 28, 30);

    expect(goodRating).toBe('AAA');
    expect(['CCC', 'D']).toContain(badRating);
    expect(getAnnualInterestRate(badRating, 30)).toBeGreaterThan(
      getAnnualInterestRate(goodRating, 80),
    );
  });

  it('khóa quyền In tiền khi Ngân hàng Trung ương Độc lập đang bật', () => {
    const setup = { ...NATION_PRESETS[0].setup, seed: 55 };
    const derived = computeDerivedModifiers(setup);
    const state = createInitialState(setup);

    // Preset 0 (Dân chủ) có centralBankIndependent = true
    expect(canPrintMoney(state, derived).ok).toBe(false);

    // Nếu tắt độc lập NHTW và bật capability printMoney (preset 1: Cộng hòa Tổng thống hoặc Độc tài)
    const authSetup = { ...NATION_PRESETS[2].setup, regime: 'militaryJunta' as const, electoralSystem: 'none' as const, seed: 55 };
    const authDerived = computeDerivedModifiers(authSetup);
    const authState = createInitialState(authSetup);
    authState.economy.centralBankIndependent = false;

    const beforeCash = authState.resources.treasury;
    const beforeInf = authState.macro.inflation;
    const res = executePrintMoney(authState, authDerived);
    expect(res.error).toBeUndefined();
    expect(res.state.resources.treasury).toBeGreaterThan(beforeCash);
    expect(res.state.macro.inflation).toBeGreaterThan(beforeInf);
  });
});
