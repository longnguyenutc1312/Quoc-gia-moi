import type { FactionId, GameState } from '@/types';
import { MINISTRY_MAP, POLICY_MAP } from '@/data';
import { clamp, round1 } from '@/engine/core/math';

export interface PolicyEligibility {
  ok: boolean;
  reasons: string[];
}

export function canEnactPolicy(state: GameState, policyId: string): PolicyEligibility {
  const node = POLICY_MAP[policyId];
  if (!node) {
    return { ok: false, reasons: ['Không tìm thấy chính sách trong dữ liệu.'] };
  }

  const reasons: string[] = [];

  if (state.policies.enacted[policyId]) {
    reasons.push('Chính sách này đã được ban hành hoặc đang triển khai.');
  }

  if (state.policies.locked.includes(policyId)) {
    reasons.push('Bị khóa chéo do đã chọn nhánh đối lập hoặc chính sách xung khắc.');
  }

  if (node.newbornOnly && state.setup.gameMode !== 'newborn') {
    reasons.push('Chính sách đặc thù chỉ áp dụng cho chế độ Quốc gia mới nổi.');
  }

  for (const reqId of node.requires) {
    const req = state.policies.enacted[reqId];
    if (!req || !req.active) {
      const reqNode = POLICY_MAP[reqId];
      reasons.push(`Cần hoàn tất chính sách tiên quyết: ${reqNode?.name ?? reqId}.`);
    }
  }

  for (const exId of node.excludes) {
    if (state.policies.enacted[exId]) {
      const exNode = POLICY_MAP[exId];
      reasons.push(`Xung khắc với chính sách đã chọn: ${exNode?.name ?? exId}.`);
    }
  }

  const funding = state.economy.budget[node.ministry] ?? 0;
  if (funding < node.minFunding) {
    const minName = MINISTRY_MAP[node.ministry]?.shortName ?? node.ministry;
    reasons.push(`Ngân sách Bộ ${minName} tối thiểu phải đạt ${node.minFunding}% (hiện tại ${funding}%).`);
  }

  if (state.resources.politicalCapital < node.pcCost) {
    reasons.push(`Thiếu Vốn chính trị (cần ${node.pcCost}, hiện có ${state.resources.politicalCapital}).`);
  }

  if (state.resources.treasury < node.budgetCost) {
    reasons.push(`Không đủ tiền mặt Ngân sách (cần ${node.budgetCost} tỷ, hiện có ${state.resources.treasury} tỷ).`);
  }

  return { ok: reasons.length === 0, reasons };
}

export function computeImplementationLag(baseLag: number, efficiency: number): number {
  if (efficiency >= 80) return Math.max(1, baseLag - 1);
  if (efficiency < 45) return baseLag + 1;
  return baseLag;
}

export interface EnactPolicyOptions {
  strength?: number;
  extraLag?: number;
  skipCost?: boolean;
}

export function enactPolicy(
  state: GameState,
  policyId: string,
  options?: EnactPolicyOptions,
): { state: GameState; error?: string } {
  if (!options?.skipCost) {
    const check = canEnactPolicy(state, policyId);
    if (!check.ok) {
      return { state, error: check.reasons[0] };
    }
  }

  const node = POLICY_MAP[policyId];
  if (!node) {
    return { state, error: 'Chính sách không tồn tại.' };
  }

  const next = structuredClone(state);

  if (!options?.skipCost) {
    next.resources.politicalCapital = round1(
      Math.max(0, next.resources.politicalCapital - node.pcCost),
    );
    next.resources.treasury = round1(next.resources.treasury - node.budgetCost);
  }

  const lagRemaining =
    computeImplementationLag(node.baseLag, next.bureaucracy.efficiency) +
    Math.max(0, options?.extraLag ?? 0);
  const strength = clamp(options?.strength ?? 1, 0.25, 1);

  next.policies.enacted[policyId] = {
    id: policyId,
    enactedTurn: next.calendar.turn,
    strength,
    lagRemaining,
    active: false,
  };

  // Khóa chéo các chính sách xung khắc
  const lockedSet = new Set(next.policies.locked);
  for (const exId of node.excludes) {
    lockedSet.add(exId);
  }
  next.policies.locked = Array.from(lockedSet);

  // Phản ứng tức thời của các nhóm lợi ích khi đề xuất chính sách
  for (const [fId, delta] of Object.entries(node.factionReactions)) {
    const faction = next.factions[fId as FactionId];
    if (faction && typeof delta === 'number') {
      faction.approval = round1(clamp(faction.approval + delta, 0, 100));
    }
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'policy' as const,
      text: `Phê duyệt triển khai chính sách "${node.name}" (hiệu lực sau ${lagRemaining} Quý).`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}
