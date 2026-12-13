import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { setPoliceModel, tickPolice } from '@/engine/security/police';
import { checkOutcome } from '@/engine/victory';

describe('police & revolution threshold', () => {
  it('Cảnh sát mật tích tụ undergroundPressure và chạm 100 kích hoạt Cách mạng', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 11 });
    const secretRes =
      state.security.police.model === 'secretPolice'
        ? { ok: true, state }
        : setPoliceModel(state, 'secretPolice');
    expect(secretRes.ok).toBe(true);

    const before = secretRes.state.hidden.undergroundPressure;
    const ticked = tickPolice(secretRes.state);
    expect(ticked.hidden.undergroundPressure).toBeGreaterThan(before);

    ticked.hidden.undergroundPressure = 100;
    const outcome = checkOutcome(ticked);
    expect(outcome).not.toBeNull();
    expect(outcome?.kind).toBe('gameOver');
    expect(outcome?.reason).toBe('revolution');
  });
});
