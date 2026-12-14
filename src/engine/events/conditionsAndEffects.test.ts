import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { evaluateCondition } from '@/engine/events/conditions';
import { applyEffects } from '@/engine/events/effects';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('events/conditions & effects', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 88 };

  it('đánh giá đúng các Condition và áp dụng Effect thuần (không mutate state gốc)', () => {
    const state = createInitialState(setup);
    const origLaw = state.core.ruleOfLaw;

    expect(evaluateCondition(state, { kind: 'stat', path: 'core.ruleOfLaw', op: '>', value: 50 })).toBe(
      origLaw > 50,
    );

    const next = applyEffects(state, [
      { kind: 'stat', path: 'core.ruleOfLaw', delta: -10 },
      { kind: 'faction', id: 'oligarchs', approval: 8 },
      { kind: 'treasury', pctAnnualRevenue: 0.05 },
    ]);

    expect(state.core.ruleOfLaw).toBe(origLaw);
    expect(next.core.ruleOfLaw).toBeCloseTo(origLaw - 10, 1);
    expect(next.factions.oligarchs.approval).toBeCloseTo(state.factions.oligarchs.approval + 8, 1);
    expect(next.resources.treasury).toBeGreaterThan(state.resources.treasury);
  });

  it('áp dụng phòng thủ mạng giảm 25% tác động cyberImpact, không giảm Effect thường', () => {
    const state = createInitialState(setup);
    const before = state.core.diplomacy;
    const cyberUnprotected = applyEffects(state, [{ kind: 'cyberImpact', path: 'core.diplomacy', delta: -20 }]);
    const defended = structuredClone(state);
    defended.security.cyberDefense = true;
    const cyberProtected = applyEffects(defended, [{ kind: 'cyberImpact', path: 'core.diplomacy', delta: -20 }]);
    const ordinary = applyEffects(defended, [{ kind: 'stat', path: 'core.diplomacy', delta: -20 }]);
    expect(cyberUnprotected.core.diplomacy).toBe(before - 20);
    expect(cyberProtected.core.diplomacy).toBe(before - 15);
    expect(ordinary.core.diplomacy).toBe(before - 20);
  });
});
