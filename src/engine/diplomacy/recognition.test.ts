import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { recomputeRecognitionLevel, requestRecognition } from '@/engine/diplomacy/recognition';

describe('diplomatic recognition', () => {
  it('nâng cấp mức công nhận song phương và tự động tính lại recognitionLevel toàn cầu', () => {
    const newborn = NATION_PRESETS.find((p) => p.setup.gameMode === 'newborn')!;
    const state = createInitialState({
      ...newborn.setup,
      scenario: 'namelessIsland',
      seed: 33,
    });
    expect(state.diplomacy.recognitionLevel).toBe('unrecognized');

    state.diplomacy.nations.ostria.relation = 40;
    const res = requestRecognition(state, 'ostria');
    expect(res.ok).toBe(true);
    expect(res.state.diplomacy.nations.ostria.recognition).toBe('adHoc');
    expect(recomputeRecognitionLevel(res.state)).toBe('adHoc');

    res.state.diplomacy.organizations.un.status = 'member';
    expect(recomputeRecognitionLevel(res.state)).toBe('deJure');
  });
});
