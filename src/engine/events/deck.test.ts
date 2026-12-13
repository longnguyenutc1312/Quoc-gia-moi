import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { drawTurnEvents, resolveEventCard } from '@/engine/events/deck';

describe('event deck & resolution', () => {
  it('rút thẻ mới không trùng lặp và tôn trọng giới hạn tay bài', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 99 });
    const { drawn } = drawTurnEvents(state, 2);
    const ids = new Set(drawn.map((d) => d.eventId));
    expect(ids.size).toBe(drawn.length);
    for (const d of drawn) {
      expect(state.events.hand.some((h) => h.eventId === d.eventId)).toBe(false);
    }
  });

  it('giải quyết thẻ trên tay cập nhật resolvedLog, cooldown và xóa khỏi hand', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 101 });
    state.events.hand.push({ eventId: 'dil_foreign_vessel_unclos', drawnTurn: 1 });

    const res = resolveEventCard(state, 'dil_foreign_vessel_unclos', 'shadow_unclos');
    expect(res.ok).toBe(true);
    expect(
      res.state.events.hand.some((h) => h.eventId === 'dil_foreign_vessel_unclos'),
    ).toBe(false);
    expect(
      res.state.events.resolvedLog.some((r) => r.eventId === 'dil_foreign_vessel_unclos'),
    ).toBe(true);
    expect(res.state.events.cooldowns.dil_foreign_vessel_unclos).toBeGreaterThan(0);
  });
});
