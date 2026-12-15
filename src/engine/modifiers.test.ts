import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import type { NationSetup } from '@/types';
import { computeDerivedModifiers } from './modifiers';

describe('computeDerivedModifiers', () => {
  it('tổng hợp đúng phép cộng, nhân và capabilities cho Cộng hòa Pháp quyền', () => {
    const setup: NationSetup = {
      ...NATION_PRESETS[0].setup, // federal + presidential + fptp + independentCourt + commonLaw
      seed: 1,
    };
    const derived = computeDerivedModifiers(setup);

    // fdiMult: 1 * 1.4 (independentCourt) * 1.1 (commonLaw) = 1.54
    expect(derived.values.fdiMult).toBeCloseTo(1.54, 4);
    // regionalUnrestMult: 0.5 (federal)
    expect(derived.values.regionalUnrestMult).toBeCloseTo(0.5, 4);
    // polarizationDrift: 0.4 (fptp)
    expect(derived.values.polarizationDrift).toBeCloseTo(0.4, 4);
    // Capabilities
    expect(derived.capabilities.has('executiveOrder')).toBe(true);
    expect(derived.capabilities.has('veto')).toBe(true);
    expect(derived.capabilities.has('impeachment')).toBe(true);
    expect(derived.capabilities.has('gerrymandering')).toBe(true);
    expect(derived.capabilities.has('courtPacking')).toBe(true);
    expect(derived.capabilities.has('lawfare')).toBe(false);
  });

  it('mở khóa lawfare và stateOfEmergency cho chính quyền quân sự', () => {
    const setup: NationSetup = {
      ...NATION_PRESETS[2].setup, // militaryJunta + dependentCourt
      regime: 'militaryJunta',
      electoralSystem: 'none',
      seed: 2,
    };
    const derived = computeDerivedModifiers(setup);
    expect(derived.capabilities.has('lawfare')).toBe(true);
    expect(derived.capabilities.has('stateOfEmergency')).toBe(true);
    expect(derived.values.coupRiskMult).toBeCloseTo(1.6, 4);
  });
});
