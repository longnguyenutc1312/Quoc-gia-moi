import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { canEnactPolicy, enactPolicy } from '@/engine/policies/policyTree';
import { tickPolicies } from '@/engine/policies/implementation';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('policies/policyTree — Cây Chính sách 30 ô', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 77 };

  it('kiểm tra điều kiện tiên quyết (requires), ngân sách tối thiểu (minFunding) và khóa chéo (excludes)', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 60;
    state.resources.treasury = 200;

    // Tier 2 chưa thể mở nếu chưa có Tier 1
    const t2Check = canEnactPolicy(state, 'fin_b1_t2');
    expect(t2Check.ok).toBe(false);

    // Cắt ngân sách Bộ Tài chính dưới 80% thì không mở được Tier 1
    state.economy.budget.finance = 70;
    expect(canEnactPolicy(state, 'fin_b1_t1').ok).toBe(false);

    // Cấp đủ 100% -> Ban hành fin_b1_t1 thành công và khóa chéo nhánh 2
    state.economy.budget.finance = 100;
    const res = enactPolicy(state, 'fin_b1_t1');
    expect(res.error).toBeUndefined();
    expect(res.state.policies.enacted['fin_b1_t1']).toBeDefined();
    expect(res.state.policies.enacted['fin_b1_t1'].active).toBe(false);
    expect(res.state.policies.locked).toContain('fin_b2_t1');
    expect(res.state.policies.locked).toContain('fin_b2_t2');
    expect(res.state.policies.locked).toContain('fin_b2_t3');
  });

  it('giảm dần độ trễ thực thi (lagRemaining) qua tickPolicies và kích hoạt khi về 0', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 60;
    state.resources.treasury = 200;
    state.bureaucracy.efficiency = 75;

    const enacted = enactPolicy(state, 'fin_b1_t1');
    state = enacted.state;
    const initialLag = state.policies.enacted['fin_b1_t1'].lagRemaining;
    expect(initialLag).toBeGreaterThan(0);

    for (let i = 0; i < initialLag; i++) {
      state = tickPolicies(state);
    }

    expect(state.policies.enacted['fin_b1_t1'].active).toBe(true);
    expect(state.policies.enacted['fin_b1_t1'].lagRemaining).toBe(0);
  });

  it('kích hoạt đồng thời nhiều chính sách cùng lúc mà không bị đứng độ trễ', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 80;
    state.resources.treasury = 200;

    state = enactPolicy(state, 'fin_b1_t1').state;
    state = enactPolicy(state, 'jus_b1_t1').state;

    for (let i = 0; i < 4; i++) {
      state = tickPolicies(state);
    }

    expect(state.policies.enacted['fin_b1_t1'].active).toBe(true);
    expect(state.policies.enacted['jus_b1_t1'].active).toBe(true);
    expect(state.policies.enacted['jus_b1_t1'].lagRemaining).toBe(0);
  });

  it('khóa chéo liên Bộ giữa Tư pháp Công cụ và Trung tâm Tài chính Quốc tế', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 80;
    state.resources.treasury = 200;

    const res = enactPolicy(state, 'jus_b2_t1');
    expect(res.error).toBeUndefined();
    expect(res.state.policies.locked).toContain('fin_b1_t3');
    expect(canEnactPolicy(res.state, 'fin_b1_t3').ok).toBe(false);
  });
});
