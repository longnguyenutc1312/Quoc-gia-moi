import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import type { NationSetup } from '@/types';
import { createInitialState } from './createInitialState';

describe('createInitialState', () => {
  it('khởi tạo chỉ số khác nhau giữa chế độ dân chủ và chuyên chế', () => {
    const democraticSetup: NationSetup = { ...NATION_PRESETS[0].setup, seed: 100 };
    const martialSetup: NationSetup = { ...NATION_PRESETS[2].setup, seed: 100 };

    const demState = createInitialState(democraticSetup);
    const marState = createInitialState(martialSetup);

    expect(demState.core.ruleOfLaw).toBeGreaterThan(marState.core.ruleOfLaw);
    expect(demState.macro.corruption).toBeLessThan(marState.macro.corruption);
    expect(demState.media.model).toBe('free');
    expect(marState.media.model).toBe('stateCensorship');
    expect(demState.calendar.maxTurns).toBe(32);
    expect(demState.calendar.endlessMode).toBe(false);
    expect(demState.legislature.parliament.upperHouse).not.toBeNull();
    expect(marState.legislature.parliament.upperHouse).toBeNull();
  });

  it('khởi tạo NewbornState đúng với kịch bản velvetDivorce', () => {
    const newbornSetup: NationSetup = { ...NATION_PRESETS[3].setup, seed: 202 };
    const state = createInitialState(newbornSetup);

    expect(state.newborn).not.toBeNull();
    expect(state.newborn?.scenario).toBe('velvetDivorce');
    expect(state.diplomacy.recognitionLevel).toBe('deFacto');
    expect(state.newborn?.effectiveControl).toBe(90);
  });
});
