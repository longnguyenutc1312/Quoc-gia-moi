import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { negotiateSuccession, renegotiateTreaty } from './succession';

function makeVelvetState() {
  return createInitialState({
    ...NATION_PRESETS[0].setup,
    gameMode: 'newborn',
    scenario: 'velvetDivorce',
    victoryGoal: 'survival',
    seed: 101,
  });
}

describe('newborn/succession', () => {
  it('chấp nhận >= 25% nợ Austrava giúp thu hồi đại sứ quán và giảm thù địch', () => {
    const state = makeVelvetState();
    const initialDebt = state.macro.publicDebt;
    const initialHostility = state.newborn!.motherHostility;

    const res = negotiateSuccession(state, 35, true);
    expect(res.ok).toBe(true);
    expect(res.state.newborn!.succession.debtShareAccepted).toBe(35);
    expect(res.state.newborn!.succession.embassiesRecovered).toBe(4);
    expect(res.state.macro.publicDebt).toBeGreaterThan(initialDebt);
    expect(res.state.newborn!.motherHostility).toBeLessThan(initialHostility);
  });

  it('từ chối nợ (< 25%) và bác bỏ hiệp ước biên giới làm tăng mạnh thù địch', () => {
    const state = makeVelvetState();
    const initialHostility = state.newborn!.motherHostility;

    const res = negotiateSuccession(state, 0, false);
    expect(res.ok).toBe(true);
    expect(res.state.newborn!.succession.embassiesRecovered).toBe(0);
    expect(res.state.newborn!.motherHostility).toBeGreaterThan(initialHostility + 20);
  });

  it('ký lại được các hiệp ước FTA/ICAO khi đã có công nhận tối thiểu Ad hoc', () => {
    const state = makeVelvetState();
    state.resources.politicalCapital = 25;
    state.resources.treasury = 50;

    const res = renegotiateTreaty(state, 'fta_regional');
    expect(res.ok).toBe(true);
    expect(res.state.newborn!.succession.treatiesRenegotiated).toContain('fta_regional');
  });
});
