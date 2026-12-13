import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { introduceBill, lobbyBill, voteOnBill } from '@/engine/legislature/bills';
import { evaluateBudgetPromises } from '@/engine/legislature/coalition';
import { triggerSnapElection } from '@/engine/legislature/parliament';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('legislature/parliament — Vận động hành lang, Hứa ngân sách & Bầu cử sớm', () => {
  const setup = { ...NATION_PRESETS[0].setup, regime: 'parliamentary' as const, electoralSystem: 'pr' as const, seed: 33 };

  it('hỗ trợ 3 phương thức vận động hành lang (chi PC, nhượng bộ giảm strength, hứa ngân sách)', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 80;
    state.resources.treasury = 250;

    const intro = introduceBill(state, 'fin_b1_t1');
    expect(intro.error).toBeUndefined();
    state = intro.state;
    const billId = intro.bill!.id;
    const baseSupport = intro.bill!.projectedSupport;

    // 1. Chi PC (+7 ghế)
    state = lobbyBill(state, billId, 'pc').state;
    expect(state.legislature.bills[0].projectedSupport).toBe(Math.min(100, baseSupport + 7));

    // 2. Nhượng bộ (-25% strength, +10 ghế)
    state = lobbyBill(state, billId, 'concession').state;
    expect(state.legislature.bills[0].strength).toBe(0.75);

    // 3. Đổi chác hứa ngân sách Bộ
    state = lobbyBill(state, billId, 'promise', 'finance').state;
    expect(state.legislature.promises.length).toBe(1);
    expect(state.legislature.promises[0].target).toBe('finance');
  });

  it('đánh giá lời hứa ngân sách khi đến hạn: thất hứa làm giảm loyalty và approval', () => {
    let state = createInitialState(setup);
    state.legislature.promises.push({
      id: 'p1',
      target: 'finance',
      amount: 115,
      dueTurn: 1,
      partyId: 'kingmakerParty',
      kept: null,
    });
    state.economy.budget.finance = 90; // Thất hứa (< 115%)
    const prevLoyalty = state.legislature.parliament.parties.find((p) => p.id === 'kingmakerParty')!.loyalty;

    state = evaluateBudgetPromises(state);
    const nextLoyalty = state.legislature.parliament.parties.find((p) => p.id === 'kingmakerParty')!.loyalty;
    expect(state.legislature.promises[0].kept).toBe(false);
    expect(nextLoyalty).toBeLessThan(prevLoyalty);
  });

  it('cho phép giải tán Quốc hội bầu cử sớm ở chính thể Đại nghị', () => {
    const state = createInitialState(setup);
    state.resources.politicalCapital = 40;
    const res = triggerSnapElection(state);
    expect(res.error).toBeUndefined();
    expect(res.outcome).toBeDefined();
  });

  it('không cho bỏ phiếu thông qua khi số ghế dự kiến dưới ngưỡng quá bán', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 50;
    const intro = introduceBill(state, 'fin_b1_t1');
    state = intro.state;
    state.legislature.bills[0].projectedSupport = 35;

    const vote = voteOnBill(state, intro.bill!.id);
    expect(vote.passed).toBe(false);
    expect(vote.state.legislature.bills[0].stage).toBe('failed');
  });
});
