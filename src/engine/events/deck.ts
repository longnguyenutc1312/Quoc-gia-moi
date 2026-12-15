import type { EventCard, GameState, PendingEvent } from '@/types';
import {
  ALL_EVENTS,
  AI_DIGITAL_ERA_EVENTS,
  CONFLICT_MEMOS,
  CONSTITUTIONAL_CRISIS_EVENTS,
  DILEMMAS,
  DOCTRINE_EVENTS,
  SUMMIT_DIPLOMACY_EVENTS,
  ECONOMIC_MIRACLES_TRAPS_EVENTS,
  DIPLOMACY_EVENTS,
  EVENT_MAP,
  EXILE_EVENTS,
  HYBRID_GEOPOLITICS_EVENTS,
  MULTIPOLAR_EVENTS,
  NEWBORN_EVENTS,
  PHASE6_EVENTS,
  SHADOW_STATE_CAPTURE_EVENTS,
  SOCIETY_CULTURE_EVENTS,
  DISASTER_ENV_AGRI_EVENTS,
  POLITICS_SCANDAL_EVENTS,
  BORDER_GLOBAL_LIFE_EVENTS,
  PPP_INFRA_EVENTS,
} from '@/data';
import { round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { startBorderWar } from '@/engine/security/war';
import { evaluateConditions } from './conditions';
import { applyEffects } from './effects';

function pickWeightedEvents(
  state: GameState,
  count: number,
  cards: EventCard[],
): { drawn: PendingEvent[]; nextRngState: number } {
  const existingIds = new Set(state.events.hand.map((h) => h.eventId));
  const resolvedOnceIds = new Set(
    state.events.resolvedLog
      .map((r) => r.eventId)
      .filter((id) => cards.find((c) => c.id === id)?.once),
  );

  const eligible = cards.filter((card) => {
    // The second-stage cards are exclusively delivered by their scheduled chain.
    if (/^eco_(black_gold|industrial_model|middle_income|currency_crisis|inflation|soe_reform)_2$/.test(card.id)) return false;
    if (/^(soc|dis|pol|bor)_.*_2$/.test(card.id)) return false;
    if (card.deck === 'constitutional' && card.conditions.some((condition) => condition.kind === 'setup' && condition.field === 'regime' && !condition.in.includes(state.setup.regime))) return false;
    if (existingIds.has(card.id)) return false;
    if (resolvedOnceIds.has(card.id)) return false;
    if ((state.events.cooldowns[card.id] ?? 0) > 0) return false;
    return evaluateConditions(state, card.conditions);
  });

  const pool = [...eligible];
  const drawn: PendingEvent[] = [];
  let rngState = state.rngState;

  for (let i = 0; i < count && pool.length > 0; i++) {
    const totalWeight = pool.reduce((sum, card) => sum + card.weight, 0);
    const { value, nextState } = nextFloat(rngState);
    rngState = nextState;

    let roll = value * totalWeight;
    let pickedIndex = pool.length - 1;
    for (let idx = 0; idx < pool.length; idx++) {
      roll -= pool[idx].weight;
      if (roll <= 0) {
        pickedIndex = idx;
        break;
      }
    }

    const picked = pool.splice(pickedIndex, 1)[0];
    drawn.push({
      eventId: picked.id,
      drawnTurn: state.calendar.turn,
    });
  }

  return { drawn, nextRngState: rngState };
}

export function drawConflictMemos(
  state: GameState,
  count: number,
  cards: EventCard[] = CONFLICT_MEMOS,
): { drawn: PendingEvent[]; nextRngState: number } {
  return pickWeightedEvents(state, count, cards);
}

export function drawTurnEvents(
  state: GameState,
  count = 2,
): { drawn: PendingEvent[]; nextRngState: number } {
  const maxHand = 4;
  const slots = Math.max(0, maxHand - state.events.hand.length);
  const toDraw = Math.min(count, slots);
  if (toDraw <= 0) {
    return { drawn: [], nextRngState: state.rngState };
  }

  const combinedPool: EventCard[] = [
    ...DILEMMAS,
    ...ECONOMIC_MIRACLES_TRAPS_EVENTS,
    ...CONSTITUTIONAL_CRISIS_EVENTS,
    ...HYBRID_GEOPOLITICS_EVENTS,
    ...SHADOW_STATE_CAPTURE_EVENTS,
    ...AI_DIGITAL_ERA_EVENTS,
    ...DOCTRINE_EVENTS,
    ...SUMMIT_DIPLOMACY_EVENTS,
    ...DIPLOMACY_EVENTS,
    ...CONFLICT_MEMOS,
    ...NEWBORN_EVENTS,
    ...PHASE6_EVENTS,
    ...SOCIETY_CULTURE_EVENTS,
    ...DISASTER_ENV_AGRI_EVENTS,
    ...POLITICS_SCANDAL_EVENTS,
    ...BORDER_GLOBAL_LIFE_EVENTS,
    ...PPP_INFRA_EVENTS,
    ...(state.globalOrder?.enabled ? MULTIPOLAR_EVENTS : []),
  ];
  return pickWeightedEvents(state, toDraw, combinedPool);
}

/** Moves due chained cards to the hand at the beginning of their trigger turn. */
export function deliverScheduledEvents(state: GameState): GameState {
  const next = structuredClone(state);
  const queue = next.events.scheduledEvents ?? [];
  const due = queue.filter((item) => item.triggerTurn <= next.calendar.turn);
  if (!due.length) return next;
  const handIds = new Set(next.events.hand.map((item) => item.eventId));
  for (const item of due) {
    if (!handIds.has(item.eventId) && EVENT_MAP[item.eventId]) {
      next.events.hand.push({ eventId: item.eventId, drawnTurn: next.calendar.turn });
      handIds.add(item.eventId);
    }
  }
  next.events.scheduledEvents = queue.filter((item) => item.triggerTurn > next.calendar.turn);
  return next;
}

export function drawExileEvents(
  state: GameState,
  count = 2,
): { drawn: PendingEvent[]; nextRngState: number } {
  const maxHand = 3;
  const slots = Math.max(0, maxHand - state.events.hand.length);
  const toDraw = Math.min(count, slots);
  if (toDraw <= 0) {
    return { drawn: [], nextRngState: state.rngState };
  }
  return pickWeightedEvents(state, toDraw, EXILE_EVENTS);
}

export function resolveEventCard(
  state: GameState,
  eventId: string,
  optionId: string,
  catalog: Record<string, EventCard> = EVENT_MAP,
): { ok: boolean; error?: string; state: GameState } {
  const card = catalog[eventId] ?? ALL_EVENTS.find((c) => c.id === eventId);
  if (!card) return { ok: false, error: 'Không tìm thấy thẻ sự kiện.', state };

  const pending = state.events.hand.find((h) => h.eventId === eventId);
  if (!pending) return { ok: false, error: 'Thẻ này không còn trên bàn làm việc.', state };

  const option = card.options.find((o) => o.id === optionId);
  if (!option) return { ok: false, error: 'Phương án không hợp lệ.', state };

  if (option.requires && !evaluateConditions(state, option.requires)) {
    return { ok: false, error: 'Không đáp ứng điều kiện hiến định của phương án này.', state };
  }

  const pcCost = option.cost?.politicalCapital ?? 0;
  if (state.resources.politicalCapital < pcCost) {
    return { ok: false, error: `Cần ${pcCost} Vốn chính trị.`, state };
  }

  let next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);

  if (option.cost?.pctAnnualRevenue) {
    const costAmount = round1(
      next.economy.annualRevenueBaseline * (option.cost.pctAnnualRevenue / 100),
    );
    next.resources.treasury = round1(next.resources.treasury - costAmount);
  }

  next = applyEffects(next, option.effects, {
    targetRegionId: pending.targetRegionId,
    targetNationId: pending.targetNationId,
  });

  if (option.setupModifiers) {
    for (const mod of option.setupModifiers) {
      if (evaluateConditions(next, mod.when)) {
        next = applyEffects(next, mod.effects, {
          targetRegionId: pending.targetRegionId,
          targetNationId: pending.targetNationId,
        });
      }
    }
  }

  if (option.chance) {
    const { value, nextState } = nextFloat(next.rngState);
    next.rngState = nextState;
    const branchEffects =
      value < option.chance.p ? option.chance.success : option.chance.failure;
    next = applyEffects(next, branchEffects, {
      targetRegionId: pending.targetRegionId,
      targetNationId: pending.targetNationId,
    });
  }

  // Xử lý kích hoạt chiến tranh biên giới nếu chọn tổng động viên ở crisis_border_war
  if (eventId === 'crisis_border_war' && optionId === 'war_total_mobilization') {
    next = startBorderWar(next, pending.targetNationId ?? 'maravia');
  }

  next.events.hand = next.events.hand.filter((h) => h.eventId !== eventId);
  next.events.resolvedLog.push({
    eventId,
    optionId,
    turn: next.calendar.turn,
  });
  if (card.cooldown > 0) {
    next.events.cooldowns[eventId] = card.cooldown;
  }

  if (card.deck === 'crisis') {
    next.events.activeCrises = next.events.activeCrises.filter(
      (c) => c.crisisId !== eventId,
    );
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'event' as const,
      text: `${card.title}: Chọn "${option.label}".`,
    },
    ...next.log,
  ].slice(0, 50);

  return { ok: true, state: next };
}
