import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { launchAntiCorruptionCampaign, setRecruitmentModel } from '@/engine/bureaucracy';
import { tickPolicies } from '@/engine/policies/implementation';
import { enactPolicy } from '@/engine/policies/policyTree';
import { createInitialState } from '@/engine/setup/createInitialState';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { applyBureaucracyTick } from '@/engine/bureaucracy';

describe('bureaucracy — Hành chính, Sợ sai & Cù nhầy', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 44 };

  it('chống tham nhũng cực đoan kích hoạt Tâm lý Sợ sai đóng băng tiến độ chính sách', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 80;
    state.resources.treasury = 250;

    state = enactPolicy(state, 'fin_b1_t1').state;
    const lagBefore = state.policies.enacted['fin_b1_t1'].lagRemaining;

    state = launchAntiCorruptionCampaign(state, 'extreme').state;
    expect(state.hidden.chillingEffectTurns).toBe(3);

    state = tickPolicies(state);
    expect(state.policies.enacted['fin_b1_t1'].lagRemaining).toBe(lagBefore);
  });

  it('đổi mô hình tuyển dụng sang Thân hữu làm giảm hiệu suất', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 30;
    const res = setRecruitmentModel(state, 'patronage');
    expect(res.state.bureaucracy.recruitment).toBe('patronage');
    expect(res.state.bureaucracy.efficiency).toBeLessThan(state.bureaucracy.efficiency);
  });

  it('ACA độc lập giảm tham nhũng tốt hơn, state capture làm chậm thanh tra nội bộ', () => {
    const state = createInitialState(setup);
    state.macro.corruption = 50;
    state.bureaucracy.antiCorruptionModel = 'independentAca';
    const independent = applyBureaucracyTick(state, computeDerivedModifiers(setup));
    state.bureaucracy.antiCorruptionModel = 'none';
    const none = applyBureaucracyTick(state, computeDerivedModifiers(setup));
    expect(independent.macro.corruption).toBeLessThan(none.macro.corruption);

    state.bureaucracy.antiCorruptionModel = 'topDown';
    state.bureaucracy.stateCapture = 80;
    const captured = applyBureaucracyTick(state, computeDerivedModifiers(setup));
    expect(captured.macro.corruption).toBeGreaterThan(independent.macro.corruption);
  });

  it('state capture trên 65 làm giảm một nửa hiệu lực các đợt thanh tra', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 80;
    state.macro.corruption = 50;
    const normal = launchAntiCorruptionCampaign(state, 'moderate').state;
    state.bureaucracy.stateCapture = 66;
    const hindered = launchAntiCorruptionCampaign(state, 'moderate').state;
    expect(50 - normal.macro.corruption).toBeCloseTo(6, 1);
    expect(50 - hindered.macro.corruption).toBeCloseTo(3, 1);
  });
});
