import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn } from '@/engine/turn/endTurn';
import { applyEffects } from '@/engine/events/effects';
import { deliverScheduledEvents } from '@/engine/events/deck';
import { advanceCalendar } from '@/engine/core/calendar';

describe('turn/endTurn — Vòng lặp Phase 2 & Quyết toán Q4', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 99 };

  it('chạy 4 Quý liên tiếp cập nhật FiscalReport, lịch sử, Q4 log và rút Tờ trình Xung đột', () => {
    let state = createInitialState(setup);
    expect(state.events.hand.length).toBeGreaterThanOrEqual(1);

    for (let i = 0; i < 4; i++) {
      state = endTurn(state);
    }

    expect(state.calendar.year).toBe(2);
    expect(state.calendar.quarter).toBe(1);
    expect(state.calendar.turn).toBe(5);
    expect(state.history.length).toBe(5);
    expect(state.economy.lastReport).not.toBeNull();
    expect(state.log.some((entry) => entry.text.includes('Quyết toán Năm 1'))).toBe(true);
  });

  it('kích hoạt Game Over (Vỡ nợ) khi âm ngân sách liên tiếp ở hạng tín nhiệm D', () => {
    let state = createInitialState(setup);
    state.resources.treasury = 0;
    state.macro.publicDebt = 2000;
    state.macro.creditRating = 'D';
    state.core.ruleOfLaw = 40;
    state.economy.deficitStreak = 2;
    state.economy.taxes = { corporate: 0.02, income: 0.02, vat: 0.02, property: 0.02 };

    state = endTurn(state);
    expect(state.outcome).not.toBeNull();
    expect(state.outcome?.kind).toBe('gameOver');
    expect(state.outcome?.reason).toBe('default');
  });

  it('hẹn sự kiện bước 2 và chuyển vào tay đúng sau số Quý delay', () => {
    let state = createInitialState(setup);
    state = applyEffects(state, [{ kind: 'queueEvent', eventId: 'eco_black_gold_2', delay: 3 }]);
    expect(state.events.hand.some((card) => card.eventId === 'eco_black_gold_2')).toBe(false);
    expect(state.events.scheduledEvents).toEqual([{ eventId: 'eco_black_gold_2', triggerTurn: 4 }]);
    state.calendar = advanceCalendar(state.calendar);
    state.calendar = advanceCalendar(state.calendar);
    state.calendar = advanceCalendar(state.calendar);
    state = deliverScheduledEvents(state);
    expect(state.events.hand.some((card) => card.eventId === 'eco_black_gold_2')).toBe(true);
    expect(state.events.hand.find((card) => card.eventId === 'eco_black_gold_2')?.drawnTurn).toBe(4);
    expect(state.events.scheduledEvents).toEqual([]);
  });

  it('biên độ biến động treasury mỗi Quý nằm trong ngưỡng hợp lý qua 8 Quý liên tiếp', () => {
    let state = createInitialState(setup);
    for (let i = 0; i < 8; i++) {
      const prevTreasury = state.resources.treasury;
      state = endTurn(state);
      const deltaTreasury = state.resources.treasury - prevTreasury;
      expect(Math.abs(deltaTreasury)).toBeLessThan(150);
    }
  });
});
