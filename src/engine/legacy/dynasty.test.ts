import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { startNextGeneration } from './dynasty';

describe('legacy/dynasty', () => {
  it('bảo toàn nền tảng vật chất và reset PC = 50, Approval = 60, Nội các mới khi chuyển giao hòa bình (+20 năm)', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 201 });
    state.macro.gdp = 240;
    state.macro.publicDebt = 260; // Debt/GDP > 1.0 -> debtBurden
    state.industrial!.coreTech = 82; // > 75 -> siliconShield
    state.demographics!.elderly = 24; // > 22 -> agingBomb
    state.resourcesClimate!.resStock = 42;
    state.resources.politicalCapital = 12;
    state.macro.approval = 28;
    const prevYear = state.calendar.year;

    const gen2 = startNextGeneration(state, 'peaceful');

    expect(gen2.status).toBe('playing');
    expect(gen2.outcome).toBeNull();
    expect(gen2.dynasty?.generation).toBe(2);
    expect(gen2.dynasty?.previousLeaders.length).toBe(1);
    expect(gen2.calendar.year).toBe(prevYear + 20);
    expect(gen2.calendar.turn).toBe(1);

    // Bảo toàn nền tảng vật chất
    expect(gen2.macro.gdp).toBe(240);
    expect(gen2.macro.publicDebt).toBe(260);
    expect(gen2.industrial?.coreTech).toBe(82);
    expect(gen2.demographics?.elderly).toBe(24);
    expect(gen2.resourcesClimate?.resStock).toBe(42);

    // Reset lãnh đạo mới
    expect(gen2.resources.politicalCapital).toBe(50);
    expect(gen2.macro.approval).toBe(60);
    expect(Object.keys(gen2.cabinet!.ministers)).toHaveLength(5);

    // Buff & Debuff di sản
    expect(gen2.dynasty?.inheritedBuffs).toContain('debtBurden');
    expect(gen2.dynasty?.inheritedBuffs).toContain('siliconShield');
    expect(gen2.dynasty?.inheritedBuffs).toContain('agingBomb');
  });

  it('hỗ trợ Cú sốc Đổi chế độ (+5 năm) và gắn debuff regimeShock', () => {
    const state = createInitialState({ ...NATION_PRESETS[1].setup, seed: 202 });
    const prevYear = state.calendar.year;
    const gen2 = startNextGeneration(state, 'regimeShift');

    expect(gen2.calendar.year).toBe(prevYear + 5);
    expect(gen2.dynasty?.inheritedBuffs).toContain('regimeShock');
    expect(gen2.resources.politicalCapital).toBe(50);
  });
});
