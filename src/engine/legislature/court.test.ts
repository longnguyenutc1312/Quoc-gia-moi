import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { introduceBill, passPreReview } from '@/engine/legislature/bills';
import { packCourt, respondToCourtRuling, reviewBillAtCourt } from '@/engine/legislature/court';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('legislature/court — Tiền kiểm, Hậu kiểm VI HIẾN & Nhồi thẩm phán', () => {
  it('Hội đồng Bảo hiến (Tiền kiểm) đưa dự luật vào giai đoạn preReview trước Quốc hội', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      constitutionalReview: 'constitutionalCouncil',
      seed: 12,
    });
    state.resources.politicalCapital = 60;

    const intro = introduceBill(state, 'fin_b1_t1');
    expect(intro.bill?.stage).toBe('preReview');

    const passed = passPreReview(intro.state, intro.bill!.id);
    expect(passed.state.legislature.bills[0].stage).toBe('parliament');
  });

  it('xử lý 3 phản ứng khi Tòa án tuyên VI HIẾN (Chấp nhận / Sửa mềm / Gây sức ép)', () => {
    const base = createInitialState({
      ...NATION_PRESETS[0].setup,
      constitutionalReview: 'independentCourt',
      seed: 12,
    });
    base.resources.politicalCapital = 60;
    const intro = introduceBill(base, 'jus_b2_t1');
    const billId = intro.bill!.id;

    // Giả lập trạng thái bị Tòa tuyên VI HIẾN
    const struckState = structuredClone(intro.state);
    struckState.legislature.bills[0].stage = 'court';
    struckState.judiciary.rulings.push({
      billId,
      turn: 1,
      verdict: 'unconstitutional',
      response: null,
    });

    // 1. Chấp nhận -> +5 Pháp quyền, hủy luật
    const acc = respondToCourtRuling(struckState, billId, 'accept').state;
    expect(acc.core.ruleOfLaw).toBeGreaterThan(struckState.core.ruleOfLaw);
    expect(acc.legislature.bills[0].stage).toBe('struckDown');

    // 2. Sửa mềm -> giảm strength 30% và đưa vào triển khai
    const am = respondToCourtRuling(struckState, billId, 'amend').state;
    expect(am.policies.enacted['jus_b2_t1']?.strength).toBe(0.7);
    expect(am.policies.enacted['jus_b2_t1']?.lagRemaining).toBeGreaterThan(2);

    // 3. Gây sức ép -> thực thi ngay nhưng Pháp quyền -20
    const prs = respondToCourtRuling(struckState, billId, 'pressure').state;
    expect(prs.policies.enacted['jus_b2_t1']?.strength).toBe(1);
    expect(prs.core.ruleOfLaw).toBe(Math.max(0, struckState.core.ruleOfLaw - 20));
  });

  it('Chủ quyền Nghị viện bỏ qua cửa Tòa án và cho phép thông qua thẳng', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      constitutionalReview: 'parliamentarySovereignty',
      seed: 12,
    });
    state.resources.politicalCapital = 60;
    const intro = introduceBill(state, 'fin_b1_t1');
    const res = reviewBillAtCourt(intro.state, intro.bill!.id);
    expect(res.verdict).toBe('constitutional');
    expect(res.state.policies.enacted['fin_b1_t1']).toBeDefined();
  });

  it('nhồi thẩm phán tăng số ghế trung thành nhưng làm giảm Pháp quyền', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      constitutionalReview: 'independentCourt',
      seed: 12,
    });
    state.resources.politicalCapital = 40;
    const res = packCourt(state);
    expect(res.error).toBeUndefined();
    expect(res.state.judiciary.judgesLoyal).toBe(state.judiciary.judgesLoyal + 2);
    expect(res.state.core.ruleOfLaw).toBeLessThan(state.core.ruleOfLaw);
  });
});
