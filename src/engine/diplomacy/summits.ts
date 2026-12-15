import type {
  ActiveTreaty,
  FactionId,
  GameState,
  NationRelation,
  RivalReactionType,
  SummitRole,
  TreatyId,
  TreatyStrategy,
  VisitLevel,
} from '@/types';
import { NATIONS } from '@/data/nations';
import { TREATY_MAP } from '@/data/treaties';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';

export type SummitResult = { ok: true; state: GameState; message?: string } | { ok: false; state: GameState; error: string };
export type PartnershipTier = NonNullable<NationRelation['partnershipTier']>;

export interface PartnershipTierBenefit {
  label: string;
  fdiBonus: number;
  diplomacyBonus: number;
  sanctionReduction: number;
  ratificationBonus: number;
  summary: string;
}

export const PARTNERSHIP_TIER_BENEFITS: Record<PartnershipTier, PartnershipTierBenefit> = {
  normal: {
    label: 'Bình thường',
    fdiBonus: 0,
    diplomacyBonus: 0,
    sanctionReduction: 0,
    ratificationBonus: 0,
    summary: 'Không có ưu đãi đặc biệt.',
  },
  comprehensive: {
    label: 'Đối tác Toàn diện',
    fdiBonus: 0.04,
    diplomacyBonus: 0,
    sanctionReduction: 0,
    ratificationBonus: 0,
    summary: '+4% hiệu quả thu hút FDI/thương mại.',
  },
  strategic: {
    label: 'Đối tác Chiến lược',
    fdiBonus: 0.08,
    diplomacyBonus: 0,
    sanctionReduction: 0.2,
    ratificationBonus: 0,
    summary: '+8% hiệu quả FDI, giảm 20% rủi ro căng thẳng/cấm vận.',
  },
  csp: {
    label: 'Đối tác Chiến lược Toàn diện',
    fdiBonus: 0.12,
    diplomacyBonus: 2,
    sanctionReduction: 0.35,
    ratificationBonus: 6,
    summary: '+12% hiệu quả FDI, +2 Vị thế Quốc tế, giảm 35% rủi ro cấm vận, +6% Tập thắng phê chuẩn.',
  },
};

const VISIT_PC_COST: Record<VisitLevel, number> = { working: 3, official: 7, state: 16, multilateral: 6 };
const OUTBOUND_TREASURY_COST: Record<VisitLevel, number> = { working: 0, multilateral: 0, official: 0, state: 1 };
const HOST_TREASURY_COST: Record<VisitLevel, number> = { working: 1, multilateral: 1, official: 2, state: 4 };

export function getVisitPcCost(level: VisitLevel): number {
  return VISIT_PC_COST[level];
}

export function getVisitTreasuryCost(role: SummitRole, level: VisitLevel): number {
  return role === 'host' ? HOST_TREASURY_COST[level] : OUTBOUND_TREASURY_COST[level];
}

export function getRoleReactionMultiplier(role: SummitRole): number {
  return role === 'host' ? 1.25 : 0.8;
}

export function getPartnershipFdiMultiplier(state: GameState): number {
  const totalBonus = Object.values(state.diplomacy.nations).reduce(
    (sum, n) => sum + PARTNERSHIP_TIER_BENEFITS[n.partnershipTier ?? 'normal'].fdiBonus,
    0,
  );
  return 1 + Math.min(0.4, totalBonus);
}

export function getPartnershipSanctionReduction(state: GameState): number {
  return Math.max(
    0,
    ...Object.values(state.diplomacy.nations).map(
      (n) => PARTNERSHIP_TIER_BENEFITS[n.partnershipTier ?? 'normal'].sanctionReduction,
    ),
  );
}

const counterpart = (state: GameState, nationId: string) =>
  nationId === 'valeria'
    ? 'korsakov'
    : nationId === 'korsakov'
      ? 'valeria'
      : Object.keys(state.diplomacy.nations).find((id) => id !== nationId && ['valeria', 'korsakov'].includes(id));

export function startSummit(state: GameState, nationId: string, role: SummitRole, level: VisitLevel): SummitResult {
  const nation = state.diplomacy.nations[nationId];
  if (!nation) return { ok: false, state, error: 'Không tìm thấy quốc gia được mời hoặc thăm viếng.' };
  if (state.diplomacy.pendingSummit) return { ok: false, state, error: 'Đang có một phiên công du hoặc thượng đỉnh chưa kết thúc.' };
  if (level === 'state' && nation.stateVisitUsed) {
    return { ok: false, state, error: 'Đã thực hiện thăm cấp Nhà nước với quốc gia này trong nhiệm kỳ hiện tại.' };
  }
  if (level === 'state' && state.diplomacy.doctrine === 'bamboo' && state.diplomacy.alliance) {
    return { ok: false, state, error: 'Học thuyết Tự chủ Không liên kết không cho phép gắn chuyến thăm với liên minh quân sự.' };
  }

  const pcCost = getVisitPcCost(level);
  const treasuryCost = getVisitTreasuryCost(role, level);
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, state, error: `Cần ${pcCost} Vốn Chính trị để tổ chức chuyến thăm.` };
  }
  if (state.resources.treasury < treasuryCost) {
    return { ok: false, state, error: `Cần ${treasuryCost} tỷ Ngân khố để chi phí lễ tân ngoại giao.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.resources.treasury = round1(next.resources.treasury - treasuryCost);
  const target = next.diplomacy.nations[nationId];
  if (level === 'state') target.stateVisitUsed = true;

  let message: string | undefined;
  const isFirstVisit = !next.diplomacy.firstVisitNationId;
  const roleReactionScale = getRoleReactionMultiplier(role);

  if (isFirstVisit) {
    next.diplomacy.firstVisitNationId = nationId;
    const bonus = level === 'multilateral' ? 7 : 12;
    target.relation = round1(clamp(target.relation + bonus, -100, 100));
    const rivalId = counterpart(next, nationId);
    const rival = rivalId ? next.diplomacy.nations[rivalId] : undefined;
    if (rival && next.diplomacy.doctrine !== 'bamboo') {
      const basePenalty = level === 'state' ? 16 : 8;
      rival.relation = round1(clamp(rival.relation - round1(basePenalty * roleReactionScale), -100, 100));
    }
    message = 'Chuyến công du đầu tiên phát đi tín hiệu định hướng chiến lược của nhiệm kỳ.';
  }

  const increment = level === 'working' ? 3 : level === 'official' ? 8 : level === 'state' ? 16 : 6;
  const firstVisitMultiplier = isFirstVisit ? 2 : 1;
  const hostRelationBonus = role === 'host' ? 3 : 0;
  target.relation = round1(clamp(target.relation + increment * firstVisitMultiplier + hostRelationBonus, -100, 100));

  if (role === 'host') {
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 2, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval + 2, 0, 100));
  }

  if (level === 'state') {
    if (target.partnershipTier !== 'csp') {
      next.core.diplomacy = round1(
        clamp(next.core.diplomacy + PARTNERSHIP_TIER_BENEFITS.csp.diplomacyBonus, 0, 100),
      );
    }
    target.partnershipTier = 'csp';
  } else if (level === 'official' && (!target.partnershipTier || target.partnershipTier === 'normal')) {
    target.partnershipTier = 'comprehensive';
  }

  const initialSupport = expectedCongressSupport(next, undefined, undefined, nationId);
  next.diplomacy.pendingSummit = {
    nationId,
    role,
    level,
    step: 'negotiation',
    expectedSupport: initialSupport,
    ratificationSupport: initialSupport,
  };
  return { ok: true, state: next, message };
}

export function expectedCongressSupport(
  state: GameState,
  treatyId?: TreatyId,
  strategy?: TreatyStrategy,
  nationId?: string,
): number {
  let score = state.macro.approval * 0.35 + state.core.ruleOfLaw * 0.15 + state.security.military.loyalty * 0.1 + 50 * 0.4;
  const targetNationId = nationId ?? state.diplomacy.pendingSummit?.nationId;
  if (targetNationId) {
    const tier = state.diplomacy.nations[targetNationId]?.partnershipTier ?? 'normal';
    score += PARTNERSHIP_TIER_BENEFITS[tier].ratificationBonus;
  }
  if (treatyId) {
    const t = TREATY_MAP[treatyId];
    score += Object.values(t.factionReactions).reduce((a, b) => a + b, 0) * 0.2;
    if (strategy === 'sideLetter') score += 4;
    if (strategy === 'tyingHands') score -= 8;
  }
  return round1(clamp(score, 0, 100));
}

export function canNegotiateTreaty(state: GameState, treatyId: TreatyId, nationId?: string): string | undefined {
  const t = TREATY_MAP[treatyId];
  if (!t) return 'Không tìm thấy mẫu hiệp ước.';
  const target = nationId ?? state.diplomacy.pendingSummit?.nationId;
  if (treatyId === 'rotationalBasePact' && ['bamboo', 'armedNeutrality'].includes(state.diplomacy.doctrine ?? '')) {
    return 'Học thuyết hiện hành không cho phép ký hiệp ước tiếp cận căn cứ luân phiên.';
  }
  if (treatyId === 'regionalFortressFta') {
    const existing = state.diplomacy.activeTreaties?.find(
      (x) => x.templateId === 'regionalFortressFta' && !x.hasSideLetter && x.partnerNationId !== target,
    );
    if (existing) return 'Điều khoản Thuốc độc của hiệp định hiện hành khóa FTA với đối tác khác.';
  }
  return undefined;
}

function applyRivalReaction(next: GameState): void {
  const pending = next.diplomacy.pendingSummit;
  if (!pending || !pending.treatyId) return;

  const treaty = TREATY_MAP[pending.treatyId];
  const rivalId = counterpart(next, pending.nationId);
  const rival = rivalId ? next.diplomacy.nations[rivalId] : undefined;
  const rivalName = NATIONS.find((n) => n.id === rivalId)?.name ?? 'Siêu cường đối trọng';
  const binding = treaty.terms.length - (pending.strategy === 'sideLetter' ? 1 : 0);
  const roleScale = getRoleReactionMultiplier(pending.role);
  const sanctionBuffer = 1 - getPartnershipSanctionReduction(next);

  let reactionType: RivalReactionType;
  let response: string;
  let relationDelta = 0;
  let supportDelta = 0;

  if (pending.level === 'state' && binding >= 2) {
    reactionType = 'warningSanction';
    relationDelta = -round1(12 * roleScale * sanctionBuffer);
    supportDelta = -round1(4 * roleScale);
    response = `Bộ Ngoại giao ${rivalName} ra công hàm cảnh báo và siết van thuế quan, hạn chế chuyển giao công nghệ do hiệp ước mang tính ràng buộc cao.`;
  } else if (pending.level === 'multilateral' || binding === 0) {
    reactionType = 'counterPackage';
    relationDelta = 5;
    supportDelta = 0;
    response = `${rivalName} gửi công hàm đề xuất Gói Đối trọng hợp tác thương mại — tín dụng nhằm duy trì ảnh hưởng cân bằng trong khu vực.`;
  } else {
    reactionType = 'twoLevelEcho';
    relationDelta = -round1(6 * roleScale * sanctionBuffer);
    supportDelta = -round1(8 * roleScale);
    response = `${rivalName} phát hồi âm ngoại giao hai cấp độ, tác động tới dư luận truyền thông và gây sức ép lên các nhóm lợi ích trước thềm phê chuẩn.`;
  }

  if (rival && relationDelta !== 0) {
    rival.relation = round1(clamp(rival.relation + relationDelta, -100, 100));
  }
  pending.ratificationSupport = round1(clamp((pending.ratificationSupport ?? 50) + supportDelta, 0, 100));
  pending.rivalNationId = rivalId;
  pending.rivalReactionType = reactionType;
  pending.rivalRelationDelta = relationDelta;
  pending.rivalSupportDelta = supportDelta;
  pending.rivalResponse = response;
}

export function negotiateTreaty(state: GameState, treatyId: TreatyId, strategy: TreatyStrategy): SummitResult {
  const pending = state.diplomacy.pendingSummit;
  if (!pending || pending.step !== 'negotiation') {
    return { ok: false, state, error: 'Chưa có phiên đàm phán ở bước hai.' };
  }
  const restriction = canNegotiateTreaty(state, treatyId, pending.nationId);
  if (restriction) return { ok: false, state, error: restriction };
  if (strategy === 'tyingHands' && state.macro.approval >= 55) {
    return { ok: false, state, error: 'Chiến thuật Tự trói tay chỉ mở khi tỷ lệ ủng hộ dự kiến dưới 55%.' };
  }

  const next = structuredClone(state);
  const support = expectedCongressSupport(next, treatyId, strategy, pending.nationId);
  const adjustedSupport = strategy === 'tyingHands' ? round1(clamp(support + 10, 0, 100)) : support;

  next.diplomacy.pendingSummit = {
    ...pending,
    treatyId,
    strategy,
    step: 'rivalReaction',
    expectedSupport: adjustedSupport,
    ratificationSupport: adjustedSupport,
  };

  applyRivalReaction(next);
  return { ok: true, state: next, message: next.diplomacy.pendingSummit?.rivalResponse };
}

export function computeRivalReaction(state: GameState): SummitResult {
  const p = state.diplomacy.pendingSummit;
  if (!p || p.step !== 'rivalReaction' || !p.treatyId) {
    return { ok: false, state, error: 'Chưa có hiệp ước chờ phản ứng đối thủ.' };
  }
  const next = structuredClone(state);
  const pending = next.diplomacy.pendingSummit!;
  if (!pending.rivalResponse) {
    applyRivalReaction(next);
  }
  pending.step = 'ratification';
  return { ok: true, state: next, message: pending.rivalResponse };
}

export function computeSidePaymentBonus(
  treatyId: TreatyId,
  payments: Partial<Record<FactionId, number>>,
): number {
  const treaty = TREATY_MAP[treatyId];
  let bonus = 0;
  for (const [faction, amount] of Object.entries(payments) as [FactionId, number][]) {
    if (!amount || amount <= 0) continue;
    bonus += Math.min(12, amount * 0.5) + (treaty.factionReactions[faction] > 0 ? Math.min(4, treaty.factionReactions[faction] * 0.1) : 0);
  }
  return round1(bonus);
}

export function ratifyTreaty(
  state: GameState,
  opts: { vote: 'for' | 'against'; sidePayments?: Partial<Record<FactionId, number>>; provisional?: boolean },
): SummitResult {
  const p = state.diplomacy.pendingSummit;
  if (!p || p.step !== 'ratification' || !p.treatyId || !p.strategy) {
    return { ok: false, state, error: 'Hiệp ước chưa tới bước phê chuẩn.' };
  }
  const treaty = TREATY_MAP[p.treatyId];
  const threshold = treaty.ratificationThreshold;
  const payments = opts.sidePayments ?? {};
  const totalCost = Object.values(payments).reduce((a, b) => a + (b ?? 0), 0);

  if (opts.vote === 'against' && !opts.provisional) {
    const next = structuredClone(state);
    next.diplomacy.pendingSummit = null;
    return {
      ok: true,
      state: next,
      message: 'Đã rút lại hiệp ước trước phiên biểu quyết; không phát sinh chi phí đền bù.',
    };
  }

  if (state.resources.treasury < totalCost) {
    return { ok: false, state, error: 'Ngân khố không đủ cho các khoản đền bù nhóm lợi ích.' };
  }

  const baseSupport = p.ratificationSupport ?? expectedCongressSupport(state, p.treatyId, p.strategy, p.nationId);
  const support = round1(clamp(baseSupport + computeSidePaymentBonus(p.treatyId, payments), 0, 100));
  const passed = opts.vote === 'for' && support >= threshold;

  if (!passed && !opts.provisional) {
    const next = structuredClone(state);
    next.resources.treasury = round1(next.resources.treasury - totalCost);
    next.diplomacy.pendingSummit = null;
    return {
      ok: true,
      state: next,
      message: 'Quốc hội bác bỏ hiệp ước do không đạt đủ ngưỡng phiếu phê chuẩn.',
    };
  }

  const next = structuredClone(state);
  next.resources.treasury = round1(next.resources.treasury - totalCost);
  const hasSideLetter = p.strategy === 'sideLetter';
  const provisional = !passed && Boolean(opts.provisional);
  let courtSuspended = false;
  if (provisional) {
    next.macro.stability = round1(clamp(next.macro.stability - 15, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 15, 0, 100));
    next.hidden.scandalHeat = round1(clamp(next.hidden.scandalHeat + 20, 0, 100));
    const roll = nextFloat(next.rngState);
    next.rngState = roll.nextState;
    courtSuspended = roll.value < 0.25;
  }

  const active: ActiveTreaty = {
    id: `${p.treatyId}_${p.nationId}_${next.calendar.turn}`,
    templateId: p.treatyId,
    partnerNationId: p.nationId,
    strategy: p.strategy,
    hasSideLetter,
    provisional,
    reviewTurnsLeft: treaty.reviewTurns,
    benefitScale: hasSideLetter ? 0.75 : 1,
    bindingTerms: hasSideLetter
      ? treaty.terms.filter((term) => !treaty.sideLetterRemoves.some((remove) => term.toLowerCase().includes(remove.toLowerCase())))
      : [...treaty.terms],
    turnsActive: 0,
    maintenanceCost: treaty.cost,
    suspended: courtSuspended,
  };
  next.diplomacy.activeTreaties = [...(next.diplomacy.activeTreaties ?? []), active];
  next.diplomacy.pendingSummit = null;

  return {
    ok: true,
    state: next,
    message: provisional
      ? courtSuspended
        ? 'Tòa án Hiến pháp đình chỉ tạm thời hiệp ước theo thủ tục khẩn cấp.'
        : 'Hiệp ước được áp dụng tạm thời bằng sắc lệnh; còn nguy cơ bị Tòa án đình chỉ.'
      : 'Hiệp ước được Quốc hội phê chuẩn.',
  };
}

export function tickActiveTreaties(state: GameState): GameState {
  if (!state.diplomacy.activeTreaties?.length) return state;
  const next = structuredClone(state);
  const remain: ActiveTreaty[] = [];
  for (const active of next.diplomacy.activeTreaties ?? []) {
    const t = TREATY_MAP[active.templateId];
    active.turnsActive += 1;
    active.reviewTurnsLeft = Math.max(0, active.reviewTurnsLeft - 1);
    const scale = active.suspended ? 0 : active.benefitScale;
    next.macro.gdpGrowth = round1(clamp(next.macro.gdpGrowth + t.benefit.gdpGrowth * 0.15 * scale, -10, 15));
    next.resources.treasury = round1(next.resources.treasury + t.benefit.treasury * scale);
    next.security.military.combatPower = round1(clamp(next.security.military.combatPower + t.benefit.combatPower * 0.03 * scale, 0, 100));
    next.core.diplomacy = round1(clamp(next.core.diplomacy + t.benefit.diplomacy * 0.05 * scale, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + t.benefit.ruleOfLaw * 0.05 * scale, 0, 100));
    if (active.templateId === 'stealthFighterDeal' || active.templateId === 'rotationalBasePact' || active.templateId === 'nuclearLifecycleTreaty') {
      next.resources.treasury = round1(next.resources.treasury - (active.maintenanceCost ?? t.cost) * 0.02);
    }
    if (active.templateId === 'tiedInfraCredit') next.macro.publicDebt = round1(next.macro.publicDebt + Math.max(1, next.macro.gdp * 0.0008));
    if (active.templateId === 'bilateralCurrencySwap') next.macro.publicDebt = round1(next.macro.publicDebt + 0.5);
    if (active.templateId === 'rotationalBasePact' && !active.hasSideLetter && next.globalOrder?.worldOrder === 'anarchy') {
      next.macro.stability = round1(clamp(next.macro.stability - 1.5, 0, 100));
    }
    if (active.reviewTurnsLeft === 0) {
      active.reviewTurnsLeft = t.reviewTurns;
      next.events.flags[`treaty_review_${active.id}`] = true;
    }
    remain.push(active);
  }
  next.diplomacy.activeTreaties = remain;
  return next;
}

