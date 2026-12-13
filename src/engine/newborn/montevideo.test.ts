import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import {
  evaluateRecognitionTier,
  joinSoftRecognitionOrg,
  launchUnMembershipBid,
  recalculateMontevideo,
} from './montevideo';

function makeNewbornState(scenario: 'velvetDivorce' | 'ashesOfIndependence' | 'namelessIsland') {
  return createInitialState({
    ...NATION_PRESETS[0].setup,
    gameMode: 'newborn',
    scenario,
    victoryGoal: 'survival',
    seed: 42,
  });
}

describe('newborn/montevideo', () => {
  it('tính toán 4 trụ cột Montevideo và effectiveControl hợp lệ', () => {
    const state = makeNewbornState('ashesOfIndependence');
    const updated = recalculateMontevideo(state);
    expect(updated.newborn).not.toBeNull();
    expect(updated.newborn!.effectiveControl).toBeGreaterThan(0);
    expect(updated.newborn!.montevideo.population).toBeGreaterThan(0);
    expect(updated.newborn!.montevideo.territory).toBeGreaterThan(0);
    expect(updated.newborn!.montevideo.government).toBeGreaterThan(0);
    expect(updated.newborn!.montevideo.capacity).toBeGreaterThan(0);
  });

  it('cho phép gia nhập tổ chức phi chính trị (UPU/FIFA) và nâng bậc công nhận', () => {
    const state = makeNewbornState('namelessIsland');
    state.resources.politicalCapital = 30;
    state.resources.treasury = 50;

    const r1 = joinSoftRecognitionOrg(state, 'upu');
    expect(r1.ok).toBe(true);
    expect(r1.state.newborn!.softRecognitionOrgs).toContain('upu');
    expect(evaluateRecognitionTier(r1.state)).not.toBe('unrecognized');
  });

  it('bị Veto khi nộp đơn vào LHQ nếu Học thuyết Hallstein còn hiệu lực và thiếu bảo trợ', () => {
    const state = makeNewbornState('namelessIsland');
    state.resources.politicalCapital = 40;
    state.core.diplomacy = 75;
    state.newborn!.effectiveControl = 85;
    state.diplomacy.patron = null;

    const bid = launchUnMembershipBid(state);
    expect(bid.ok).toBe(true);
    expect(bid.admitted).toBe(false);
    expect(bid.state.diplomacy.organizations.un.status).toBe('vetoed');
  });

  it('có thể gia nhập LHQ khi đã gỡ Hallstein và đủ điều kiện Montevideo', () => {
    const state = makeNewbornState('velvetDivorce');
    state.resources.politicalCapital = 40;
    state.core.diplomacy = 90;
    state.newborn!.effectiveControl = 92;
    state.newborn!.hallsteinActive = false;
    state.newborn!.softRecognitionOrgs = ['upu', 'icann', 'fifa', 'ioc'];
    state.diplomacy.patron = 'valeria';
    for (const n of Object.values(state.diplomacy.nations)) {
      n.recognition = 'deFacto';
    }

    const bid = launchUnMembershipBid(state);
    expect(bid.ok).toBe(true);
    expect(bid.admitted).toBe(true);
    expect(bid.state.diplomacy.organizations.un.status).toBe('member');
    expect(bid.state.diplomacy.recognitionLevel).toBe('deJure');
  });
});
