import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { perceive } from '@/engine/perception';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('perception — Lớp Nhận thức & Bẫy Mù thông tin', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 88 };

  it('hiển thị số liệu chính xác khi intelAccuracy >= 70', () => {
    const state = createInitialState(setup);
    state.resources.intelAccuracy = 90;
    const perceived = perceive(state);

    expect(perceived.isNoisy).toBe(false);
    expect(perceived.core.population).toBe(state.core.population);
  });

  it('gắn cờ isNoisy và làm nhiễu tất định số liệu khi intelAccuracy < 70', () => {
    const state = createInitialState(setup);
    state.resources.intelAccuracy = 40;
    state.media.model = 'stateCensorship';

    const p1 = perceive(state);
    const p2 = perceive(state);
    expect(p1.isNoisy).toBe(true);
    expect(p1.core.population).toBe(p2.core.population); // Tất định theo turn & seed
    expect(p1.core.population).not.toBe(state.core.population);
  });
});
