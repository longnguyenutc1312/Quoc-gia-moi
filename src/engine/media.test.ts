import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { applyMediaTick, chooseMediaSpin, setMediaModel } from '@/engine/media';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('media — Kiểm duyệt, Spin & Hiệu ứng Streisand', () => {
  const setup = { ...NATION_PRESETS[0].setup, seed: 66 };

  it('kiểm duyệt toàn diện làm toàn bộ tít báo mới chỉ còn tin ca ngợi một màu', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 40;
    state = setMediaModel(state, 'stateCensorship').state;
    state = applyMediaTick(state);

    const latest = state.media.headlines.slice(0, 2);
    expect(latest.every((h) => h.tone === 'praise')).toBe(true);
    expect(state.resources.intelAccuracy).toBeLessThan(92);
  });

  it('kích hoạt Hiệu ứng Streisand khi cố che giấu bê bối lúc niềm tin báo chí < 40', () => {
    let state = createInitialState(setup);
    state.resources.politicalCapital = 40;
    state.media.trust = 30;
    state.hidden.scandalHeat = 25;
    state = chooseMediaSpin(state, 'distraction').state;
    state.hidden.scandalHeat = 25;
    state.media.lastSpin = 'distraction';

    const next = applyMediaTick(state);
    expect(next.hidden.scandalHeat).toBeGreaterThan(25);
  });
});
