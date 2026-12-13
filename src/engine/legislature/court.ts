import type { CourtRuling, GameState } from '@/types';
import { POLICY_MAP } from '@/data';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { enactPolicy } from '@/engine/policies/policyTree';

export function computeStrikeProbability(state: GameState, billId: string): number {
  const bill = state.legislature.bills.find((b) => b.id === billId);
  if (!bill) return 0;

  if (
    state.setup.constitutionalReview === 'parliamentarySovereignty' ||
    state.judiciary.emergencyActive
  ) {
    return 0;
  }

  const derived = computeDerivedModifiers(state.setup);
  const loyalRatio =
    state.judiciary.judgesTotal > 0
      ? state.judiciary.judgesLoyal / state.judiciary.judgesTotal
      : 0.5;

  const base = bill.sensitive ? 0.34 : 0.08;
  const eoPenalty = bill.viaExecutiveOrder ? 0.24 : 0;
  const independenceFactor = (state.judiciary.courtIndependence / 100) * 0.45;
  const loyaltyRelief = loyalRatio * 0.35;
  const raw = (base + eoPenalty + independenceFactor - loyaltyRelief) * derived.values.courtStrikeMult;

  return clamp(raw, 0.02, 0.88);
}

export function reviewBillAtCourt(
  state: GameState,
  billId: string,
): { state: GameState; verdict: 'constitutional' | 'unconstitutional' } {
  let next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId);
  if (!bill) {
    return { state: next, verdict: 'constitutional' };
  }

  const strikeProb = computeStrikeProbability(next, billId);
  const { value, nextState } = nextFloat(next.rngState);
  next.rngState = nextState;

  const isUnconstitutional = strikeProb > 0 && value < strikeProb;
  const verdict: CourtRuling['verdict'] = isUnconstitutional
    ? 'unconstitutional'
    : 'constitutional';

  const node = POLICY_MAP[bill.policyId];

  if (verdict === 'constitutional') {
    bill.stage = 'implementing';
    next.judiciary.rulings.push({
      billId,
      turn: next.calendar.turn,
      verdict: 'constitutional',
      response: null,
    });
    const enacted = enactPolicy(next, bill.policyId, {
      strength: bill.strength,
      extraLag: bill.amendedCount,
      skipCost: true,
    });
    next = enacted.state;
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: `Cơ quan Bảo hiến xác nhận "${node?.name ?? bill.policyId}" hợp hiến và cho phép thực thi.`,
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    bill.stage = 'court';
    next.judiciary.rulings.push({
      billId,
      turn: next.calendar.turn,
      verdict: 'unconstitutional',
      response: null,
    });
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: `Tòa án tuyên VI HIẾN đối với dự luật "${node?.name ?? bill.policyId}". Chờ phản hồi của Nguyên thủ.`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { state: next, verdict };
}

export function respondToCourtRuling(
  state: GameState,
  billId: string,
  response: 'accept' | 'amend' | 'pressure',
): { state: GameState; error?: string } {
  const existingBill = state.legislature.bills.find((b) => b.id === billId);
  if (!existingBill || existingBill.stage !== 'court') {
    return { state, error: 'Không có phán quyết vi hiến đang chờ xử lý cho dự luật này.' };
  }

  let next = structuredClone(state);
  const bill = next.legislature.bills.find((b) => b.id === billId)!;
  const ruling = [...next.judiciary.rulings]
    .reverse()
    .find((r) => r.billId === billId && r.verdict === 'unconstitutional');
  if (ruling) {
    ruling.response = response;
  }

  const node = POLICY_MAP[bill.policyId];

  if (response === 'accept') {
    bill.stage = 'struckDown';
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 5, 0, 100));
    next.judiciary.courtIndependence = round1(clamp(next.judiciary.courtIndependence + 3, 0, 100));
    next.factions.international.approval = round1(
      clamp(next.factions.international.approval + 4, 0, 100),
    );
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: `Chấp nhận phán quyết VI HIẾN của Tòa án với "${node?.name ?? bill.policyId}" (Pháp quyền +5).`,
      },
      ...next.log,
    ].slice(0, 50);
    return { state: next };
  }

  if (response === 'amend') {
    bill.strength = round1(Math.max(0.25, bill.strength * 0.7));
    bill.amendedCount += 1;
    bill.stage = 'implementing';
    const res = enactPolicy(next, bill.policyId, {
      strength: bill.strength,
      extraLag: bill.amendedCount,
      skipCost: true,
    });
    next = res.state;
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 1, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'court' as const,
        text: `Sửa mềm "${node?.name ?? bill.policyId}" theo yêu cầu Tòa án (hiệu lực giảm 30%, trễ thêm 1 Quý).`,
      },
      ...next.log,
    ].slice(0, 50);
    return { state: next };
  }

  // 'pressure': Gây sức ép / Nhồi ép thông qua bất chấp phán quyết
  bill.stage = 'implementing';
  const res = enactPolicy(next, bill.policyId, {
    strength: bill.strength,
    extraLag: bill.amendedCount,
    skipCost: true,
  });
  next = res.state;
  next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 20, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy - 15, 0, 100));
  next.judiciary.courtIndependence = round1(clamp(next.judiciary.courtIndependence - 15, 0, 100));
  next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat + 12, 0, 100));
  next.factions.international.approval = round1(
    clamp(next.factions.international.approval - 12, 0, 100),
  );
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'court' as const,
      text: `Gây sức ép buộc thực thi "${node?.name ?? bill.policyId}" bất chấp phán quyết VI HIẾN (Pháp quyền -20, Quốc tế -15).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function packCourt(state: GameState): { state: GameState; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  if (!derived.capabilities.has('courtPacking')) {
    return { state, error: 'Mô hình bảo hiến hiện tại không hỗ trợ nhồi thẩm phán.' };
  }
  const pcCost = 15;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị.` };
  }
  if (state.judiciary.judgesTotal >= 15) {
    return { state, error: 'Số ghế thẩm phán đã chạm trần tối đa (15 ghế).' };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.judiciary.judgesTotal += 2;
  next.judiciary.judgesLoyal += 2;
  next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 12, 0, 100));
  next.judiciary.courtIndependence = round1(clamp(next.judiciary.courtIndependence - 10, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy - 8, 0, 100));
  next.macro.polarization = round1(clamp(next.macro.polarization + 8, 0, 100));
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'court' as const,
      text: `Bổ sung 2 ghế thẩm phán thân cận (${next.judiciary.judgesLoyal}/${next.judiciary.judgesTotal} trung thành; Pháp quyền -12).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function useLawfare(
  state: GameState,
  partyId: string,
): { state: GameState; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  if (!derived.capabilities.has('lawfare')) {
    return { state, error: 'Cần mô hình Tư pháp lệ thuộc để dùng Lawfare.' };
  }
  const target = state.legislature.parliament.parties.find((p) => p.id === partyId);
  if (!target || target.isPlayer) {
    return { state, error: 'Không thể áp dụng Lawfare lên đảng cầm quyền.' };
  }
  const pcCost = 12;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);

  const opp = next.legislature.parliament.parties.find((p) => p.id === partyId)!;
  const player = next.legislature.parliament.parties.find((p) => p.isPlayer);
  const transfer = Math.min(opp.seats, 6);
  opp.seats -= transfer;
  if (player) player.seats += transfer;

  next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 10, 0, 100));
  next.core.diplomacy = round1(clamp(next.core.diplomacy - 10, 0, 100));
  next.macro.corruption = round1(clamp(next.macro.corruption + 8, 0, 100));
  next.hidden.undergroundPressure = round1(clamp(next.hidden.undergroundPressure + 5, 0, 100));
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'court' as const,
      text: `Vũ khí hóa pháp luật (Lawfare) nhắm vào ${opp.name}: vô hiệu hóa ${transfer} ghế đối lập (Pháp quyền -10).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}
