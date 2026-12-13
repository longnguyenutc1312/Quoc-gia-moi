import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { launchAntiCorruptionCampaign, setRecruitmentModel } from '@/engine/bureaucracy';
import { tickPolicies } from '@/engine/policies/implementation';
import { enactPolicy } from '@/engine/policies/policyTree';
import { createInitialState } from '@/engine/setup/createInitialState';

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
});
