import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import type { NationSetup } from '@/types';
import { createInitialState } from './createInitialState';

describe('createInitialState', () => {
  it('khởi tạo chỉ số khác nhau giữa chế độ dân chủ và chuyên chế', () => {
    const democraticSetup: NationSetup = { ...NATION_PRESETS[0].setup, seed: 100 };
    const martialSetup: NationSetup = { ...NATION_PRESETS[2].setup, regime: 'militaryJunta', electoralSystem: 'none', seed: 100 };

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

  it('thế giới ngẫu nhiên tái lập theo seed và khác nhau giữa các seed', () => {
    const setupA: NationSetup = { ...NATION_PRESETS[0].setup, seed: 317, randomizeWorld: true };
    const setupB: NationSetup = { ...NATION_PRESETS[0].setup, seed: 938, randomizeWorld: true };
    const firstA = createInitialState(setupA);
    const repeatA = createInitialState(setupA);
    const firstB = createInitialState(setupB);

    expect(firstA).toEqual(repeatA);
    expect(firstA.macro.gdp).toBeGreaterThanOrEqual(850);
    expect(firstA.macro.gdp).toBeLessThanOrEqual(1250);
    expect(firstA.resources.treasury).toBeGreaterThanOrEqual(110);
    expect(firstA.resources.treasury).toBeLessThanOrEqual(185);
    expect(firstA.macro.publicDebt).toBeGreaterThanOrEqual(200);
    expect(firstA.macro.publicDebt).toBeLessThanOrEqual(450);
    expect(firstA.resourcesClimate?.resStock).toBeGreaterThanOrEqual(30);
    expect(firstA.resourcesClimate?.resStock).toBeLessThanOrEqual(80);
    expect(firstA.startingTrait).toBeTruthy();
    expect(firstA.macro.gdp).not.toBe(firstB.macro.gdp);
    expect(firstA.resources.treasury).not.toBe(firstB.resources.treasury);
    expect(firstA.diplomacy.nations.ostria.relation).not.toBe(firstB.diplomacy.nations.ostria.relation);
    expect(firstA.diplomacy.nations.ostria.tension).not.toBe(firstB.diplomacy.nations.ostria.tension);
  });
});
