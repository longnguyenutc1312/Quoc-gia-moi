import type { Bill, BudgetPromise, GameState, MinistryId } from '@/types';
import { POLICY_MAP } from '@/data';
import { clamp, round1, round2 } from '@/engine/core/math';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { canEnactPolicy } from '@/engine/policies/policyTree';
import { reviewBillAtCourt } from './court';
import { calculateBillSupport } from './parliament';

export const MAX_BILLS_PER_TURN = 2;

export function introduceBill(
  state: GameState,
  policyId: string,
  options?: { viaExecutiveOrder?: boolean },
): { state: GameState; bill?: Bill; error?: string } {
  if (state.legislature.billsThisTurn >= MAX_BILLS_PER_TURN) {
    return {
      state,
      error: `Mỗi Quý chỉ trình tối đa ${MAX_BILLS_PER_TURN} dự luật.`,
    };
  }

  const alreadyPending = state.legislature.bills.some(
    (b) =>
      b.policyId === policyId &&
      (b.stage === 'preReview' || b.stage === 'parliament' || b.stage === 'court'),
  );
  if (alreadyPending) {
    return { state, error: 'Chính sách này đang có dự luật chờ xử lý.' };
  }

  const check = canEnactPolicy(state, policyId);
  if (!check.ok) {
    return { state, error: check.reasons[0] };
  }

  const node = POLICY_MAP[policyId];
  const derived = computeDerivedModifiers(state.setup);
  const viaEO = Boolean(options?.viaExecutiveOrder);

  if (viaEO && !derived.capabilities.has('executiveOrder')) {
    return { state, error: 'Chính thể hiện tại không có quyền ban hành Sắc lệnh hành pháp.' };
  }

  const eoExtraPc = viaEO ? 6 : 0;
  const totalPc = node.pcCost + eoExtraPc;
  if (state.resources.politicalCapital < totalPc) {
    return { state, error: `Cần ${totalPc} Vốn chính trị.` };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - totalPc);
  next.resources.treasury = round1(next.resources.treasury - node.budgetCost);
  next.legislature.billsThisTurn += 1;

  if (viaEO) {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 4, 0, 100));
  }

  const billId = `bill-${policyId}-t${next.calendar.turn}-${next.legislature.bills.length + 1}`;
  const isPreReview =
    next.setup.constitutionalReview === 'constitutionalCouncil' &&
    !next.judiciary.emergencyActive;
  const bypassParliament = viaEO || next.setup.electoralSystem === 'none';

  const bill: Bill = {
    id: billId,
    policyId,
    stage: isPreReview ? 'preReview' : bypassParliament ? 'court' : 'parliament',
    projectedSupport: calculateBillSupport(next, policyId),
    required: next.legislature.parliament.majorityThreshold,
    pcSpent: totalPc,
    strength: 1,
    concessions: 0,
    sensitive: node.sensitive,
    viaExecutiveOrder: viaEO,
    amendedCount: 0,
    introducedTurn: next.calendar.turn,
  };

  next.legislature.bills.push(bill);

  // Nếu là Sắc lệnh hoặc không có bầu cử (Con dấu cao su) -> đi thẳng qua Bảo hiến
  if (!isPreReview && bypassParliament) {
    const reviewed = reviewBillAtCourt(next, bill.id);
    next = reviewed.state;
    return {
      state: next,
      bill: next.legislature.bills.find((b) => b.id === bill.id),
    };
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'policy' as const,
      text: isPreReview
        ? `Chuyển dự luật "${node.name}" qua Hội đồng Bảo hiến tiền kiểm trước khi ra Quốc hội.`
        : `Trình dự luật "${node.name}" ra Quốc hội (dự kiến ${bill.projectedSupport}/${bill.required} ghế).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next, bill };
}

export function passPreReview(
  state: GameState,
  billId: string,
): { state: GameState; error?: string } {
  const existing = state.legislature.bills.find((b) => b.id === billId);
  if (!existing || existing.stage !== 'preReview') {
    return { state, error: 'Dự luật không ở giai đoạn tiền kiểm.' };
  }

  let next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId)!;
  const node = POLICY_MAP[bill.policyId];

  if (bill.viaExecutiveOrder || next.setup.electoralSystem === 'none') {
    const reviewed = reviewBillAtCourt(next, bill.id);
    next = reviewed.state;
    return { state: next };
  }

  // Tiền kiểm có thể yêu cầu chỉnh sửa nhẹ với luật nhạy cảm khi courtIndependence cao
  if (bill.sensitive && next.judiciary.courtIndependence >= 65) {
    bill.strength = round2(Math.max(0.5, bill.strength - 0.1));
  }
  bill.stage = 'parliament';
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'court' as const,
      text: `Hội đồng Bảo hiến hoàn tất tiền kiểm "${node?.name ?? bill.policyId}", chuyển sang Quốc hội thảo luận.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function lobbyBill(
  state: GameState,
  billId: string,
  method: 'pc' | 'concession' | 'promise',
  promiseTarget?: MinistryId,
): { state: GameState; error?: string } {
  const existing = state.legislature.bills.find((b) => b.id === billId);
  if (!existing || existing.stage !== 'parliament') {
    return { state, error: 'Dự luật không ở giai đoạn thảo luận tại Quốc hội.' };
  }

  const next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId)!;
  const node = POLICY_MAP[bill.policyId];
  const totalSeats = next.legislature.parliament.totalSeats;

  if (method === 'pc') {
    const cost = 8;
    if (next.resources.politicalCapital < cost) {
      return { state, error: `Cần ${cost} Vốn chính trị để vận động hành lang.` };
    }
    next.resources.politicalCapital = round1(next.resources.politicalCapital - cost);
    bill.pcSpent += cost;
    bill.projectedSupport = Math.min(totalSeats, bill.projectedSupport + 7);
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Vận động hành lang "${node?.name ?? bill.policyId}" bằng Vốn chính trị (+7 ghế ủng hộ).`,
      },
      ...next.log,
    ].slice(0, 50);
    return { state: next };
  }

  if (method === 'concession') {
    if (bill.strength <= 0.4) {
      return { state, error: 'Đã nhượng bộ điều khoản tối đa cho dự luật này.' };
    }
    bill.strength = round2(Math.max(0.35, bill.strength - 0.25));
    bill.concessions += 1;
    bill.projectedSupport = Math.min(totalSeats, bill.projectedSupport + 10);
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Nhượng bộ điều khoản dự luật "${node?.name ?? bill.policyId}" (hiệu lực -25%, +10 ghế ủng hộ).`,
      },
      ...next.log,
    ].slice(0, 50);
    return { state: next };
  }

  // 'promise': Đổi chác hứa tăng ngân sách Bộ ở Quý sau
  const ministry: MinistryId = promiseTarget ?? node?.ministry ?? 'finance';
  const partner =
    next.legislature.parliament.parties.find((p) => !p.isPlayer && p.seats > 0)?.id ??
    'oppositionMain';
  const promise: BudgetPromise = {
    id: `bill-promise-${billId}-${next.legislature.promises.length + 1}`,
    target: ministry,
    amount: 115,
    dueTurn: next.calendar.turn + 1,
    partyId: partner,
    kept: null,
  };
  next.legislature.promises.push(promise);
  bill.projectedSupport = Math.min(totalSeats, bill.projectedSupport + 12);
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'policy' as const,
      text: `Hứa tăng ngân sách Bộ (>= 115% vào Quý sau) để gom thêm +12 ghế cho "${node?.name ?? bill.policyId}".`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function voteOnBill(
  state: GameState,
  billId: string,
): { state: GameState; passed: boolean; error?: string } {
  const existing = state.legislature.bills.find((b) => b.id === billId);
  if (!existing || existing.stage !== 'parliament') {
    return { state, passed: false, error: 'Dự luật chưa sẵn sàng bỏ phiếu tại Quốc hội.' };
  }

  let next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId)!;
  const node = POLICY_MAP[bill.policyId];

  const passed = bill.projectedSupport >= bill.required;
  if (!passed) {
    bill.stage = 'failed';
    next.macro.approval = round1(clamp(next.macro.approval - 2, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Dự luật "${node?.name ?? bill.policyId}" bị bác tại Quốc hội (${bill.projectedSupport}/${bill.required} ghế).`,
      },
      ...next.log,
    ].slice(0, 50);
    return { state: next, passed: false };
  }

  // Đạt đa số Quốc hội -> chuyển qua cửa Bảo hiến hậu kiểm
  const reviewed = reviewBillAtCourt(next, bill.id);
  next = reviewed.state;
  return { state: next, passed: true };
}

export function withdrawBill(
  state: GameState,
  billId: string,
): { state: GameState; error?: string } {
  const existing = state.legislature.bills.find((b) => b.id === billId);
  if (!existing || existing.stage === 'enacted' || existing.stage === 'implementing') {
    return { state, error: 'Không thể rút dự luật đã có hiệu lực.' };
  }

  const next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId)!;
  bill.stage = 'withdrawn';
  const node = POLICY_MAP[bill.policyId];
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'policy' as const,
      text: `Rút dự luật "${node?.name ?? bill.policyId}" khỏi chương trình nghị sự.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}
