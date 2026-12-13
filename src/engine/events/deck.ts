import type { EventCard, GameState, PendingEvent } from '@/types';
import { CONFLICT_MEMOS } from '@/data';
import { nextFloat } from '@/engine/core/rng';
import { evaluateConditions } from './conditions';

export function drawConflictMemos(
  state: GameState,
  count: number,
  cards: EventCard[] = CONFLICT_MEMOS,
): { drawn: PendingEvent[]; nextRngState: number } {
  const existingIds = new Set(state.events.hand.map((h) => h.eventId));
  const resolvedOnceIds = new Set(
    state.events.resolvedLog.map((r) => r.eventId).filter((id) => {
      const card = cards.find((c) => c.id === id);
      return card?.once;
    }),
  );

  const eligible = cards.filter((card) => {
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
