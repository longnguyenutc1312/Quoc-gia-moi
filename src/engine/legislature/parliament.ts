import type { GameState, Party } from '@/types';
import { POLICY_MAP } from '@/data';
import { clamp, round1 } from '@/engine/core/math';
import { computeDerivedModifiers } from '@/engine/modifiers';
import { runElection, type RunElectionOutcome } from './elections';

function ideologySupportShift(party: Party, ministry: string, branch: 1 | 2): number {
  if (party.isPlayer) return 0;
  // Nhánh 1 thường nghiêng về thị trường tự do, phúc lợi mở, pháp quyền, hội nhập
  // Nhánh 2 thường nghiêng về bảo hộ nhà nước, kiểm soát an ninh, thực dụng
  if (ministry === 'finance') {
    if (branch === 1 && (party.ideology === 'centerRight' || party.ideology === 'right')) return 0.35;
    if (branch === 2 && (party.ideology === 'left' || party.ideology === 'centerLeft')) return 0.3;
  }
  if (ministry === 'interior') {
    if (branch === 1 && (party.ideology === 'left' || party.ideology === 'centerLeft')) return 0.35;
    if (branch === 2 && (party.ideology === 'nationalist' || party.ideology === 'right')) return 0.35;
  }
  if (ministry === 'defense' && branch === 2 && party.ideology === 'nationalist') {
    return 0.45;
  }
  return 0;
}

export function calculateBillSupport(
  state: GameState,
  policyId: string,
  extraSupport = 0,
): number {
  const node = POLICY_MAP[policyId];
  const { parliament } = state.legislature;
  const derived = computeDerivedModifiers(state.setup);

  let support = 0;
  for (const party of parliament.parties) {
    if (party.inGovernment) {
      // Đảng liên minh ủng hộ gần như toàn bộ nếu loyalty ổn
      const ratio = party.isPlayer ? 1 : clamp(0.65 + party.loyalty / 250, 0.55, 1);
      support += Math.round(party.seats * ratio);
    } else {
      const shift = node ? ideologySupportShift(party, node.ministry, node.branch) : 0;
      const baseOppSupport = shift > 0 ? shift : clamp((party.loyalty - 45) / 140, 0, 0.25);
      support += Math.round(party.seats * baseOppSupport);
    }
  }

  // Cohabitation (Bán tổng thống khi đối lập thắng Quốc hội) trừ ghế các luật kinh tế/nội vụ
  if (
    parliament.cohabitation &&
    node &&
    (node.ministry === 'finance' || node.ministry === 'interior')
  ) {
    support -= 15;
  }

  // Giảm nhẹ khi gridlockChance cao và phân cực lớn
  const gridlockDrag = Math.round(derived.values.gridlockChance * (state.macro.polarization / 10));
  support -= gridlockDrag;

  // Thượng viện bang (Liên bang) nếu không đủ đa số thì kéo giảm ủng hộ
  if (parliament.upperHouse && parliament.upperHouse.supportiveSeats < Math.ceil(parliament.upperHouse.seats / 2)) {
    support -= 5;
  }

  return Math.round(clamp(support + extraSupport, 0, parliament.totalSeats));
}

export function triggerSnapElection(
  state: GameState,
): { state: GameState; outcome?: RunElectionOutcome; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  if (!derived.capabilities.has('snapElection')) {
    return { state, error: 'Chính thể hiện tại không cho phép giải tán Quốc hội bầu cử sớm.' };
  }
  const pcCost = 10;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để kêu gọi bầu cử sớm.` };
  }

  const prepared = structuredClone(state);
  prepared.resources.politicalCapital = round1(prepared.resources.politicalCapital - pcCost);
  const outcome = runElection(prepared, { earlyElection: true });

  return { state: outcome.state, outcome };
}

export function applyGerrymandering(
  state: GameState,
): { state: GameState; error?: string } {
  const derived = computeDerivedModifiers(state.setup);
  if (!derived.capabilities.has('gerrymandering')) {
    return { state, error: 'Chỉ hệ thống bầu cử Đa số (FPTP) mới hỗ trợ Gerrymandering.' };
  }
  if (state.events.flags['gerrymandering_next']) {
    return { state, error: 'Bản đồ khu vực bầu cử đã được vẽ lại cho kỳ bầu cử tới.' };
  }
  const pcCost = 12;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.events.flags['gerrymandering_next'] = true;
  next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 8, 0, 100));
  next.macro.polarization = round1(clamp(next.macro.polarization + 6, 0, 100));
  next.factions.international.approval = round1(
    clamp(next.factions.international.approval - 5, 0, 100),
  );
  next.log = [
    {
      turn: next.calendar.turn,
      category: 'election' as const,
      text: 'Vẽ lại ranh giới khu vực bầu cử (Gerrymandering) chuẩn bị cho kỳ bầu cử tới (Pháp quyền -8).',
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}
