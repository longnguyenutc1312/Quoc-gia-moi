import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { endTurn } from '@/engine/turn/endTurn';
import { exportSaveToJson, importSaveFromJson } from '@/engine/save/serialize';
import { ensureWarfareState, startRegionalWar, tickWarfare } from './warfareEngine';
import { resolvePeaceConference } from './peaceConference';
import type { ConflictLevelInput } from './types';
import type { GameState } from '@/types';

const startInput = {
  conflictLevel: 'limited' as const,
  casusBelli: 'minorityProtection' as const,
  mobilization: 'standing' as const,
};

function initial() {
  return createInitialState({ ...NATION_PRESETS[0].setup, seed: 9021 });
}

describe('warfareEngine', () => {
  it('bổ sung mặc định an toàn cho save cũ chưa có trạng thái chiến tranh', () => {
    const state = initial();
    delete (state as typeof state & { warfare?: unknown }).warfare;
    const hydrated = ensureWarfareState(state);
    expect(hydrated.warfare.phase).toBe('peace');
    expect(hydrated.warfare.occupiedRegions).toEqual([]);
    expect(hydrated.warfare.ammunition).toBe(100);
  });

  it('vận hành vòng lặp từ phát động qua điều hành, hội nghị rồi hậu chiến', () => {
    let state = startRegionalWar(initial(), { ...startInput, conflictLevel: 'total_war' });
    expect(state.warfare.phase).toBe('front');
    state.warfare.ammunition = 0;
    state.warfare.drones = 0;
    state.warfare.electronicWarfare = 0;

    // Kiệt quệ chiến tranh tăng 8 điểm/quý; ngưỡng hội nghị là 75.
    for (let quarter = 0; quarter < 10; quarter += 1) state = tickWarfare(state);
    expect(state.warfare.phase).toBe('peaceConference');
    expect(state.warfare.peaceConferenceAvailable).toBe(true);

    // Chọn sáp nhập để chuyển sang giai đoạn quản trị hậu chiến.
    state = resolvePeaceConference(state, 'annexation');
    expect(state.warfare.phase).toBe('postwar');
    expect(state.warfare.occupiedRegions.length).toBeGreaterThan(0);
    const insurgency = state.warfare.occupiedRegions[0].insurgency;
    state = tickWarfare(state);
    expect(state.warfare.occupiedRegions[0].insurgency).toBeGreaterThanOrEqual(insurgency);
  });

  it('đưa các mức xung đột vào đúng ngưỡng cảnh báo, dự trữ và trạng thái cấm vận', () => {
    const cases: Array<[ConflictLevelInput, number]> = [['limited', 10], ['proxy', 18], ['total', 30]];
    for (const [conflictLevel, expectedAlert] of cases) {
      const state = startRegionalWar(initial(), { ...startInput, conflictLevel });
      expect(state.warfare.internationalAlert).toBe(expectedAlert);
      expect(state.warfare.warExhaustion).toBe(0);
      if (state.warfare.conflictLevel === 'total_war') {
        expect(state.warfare.sanctionsActive).toBe(true);
        expect(state.warfare.frozenForeignReserves).toBe(50);
        expect(state.warfare.swiftDisconnected).toBe(true);
      } else if (state.warfare.conflictLevel === 'border_limited') {
        expect(state.warfare.sanctionsActive).toBe(false);
        expect(state.warfare.swiftDisconnected).toBe(false);
      }
    }
  });

  it('kích hoạt kinh tế thời chiến khi cạn đạn và áp dụng tác động vĩ mô trong quý', () => {
    const state = startRegionalWar(initial(), startInput);
    state.warfare.ammunition = 12;
    const previousInflation = state.macro.inflation;
    const previousApproval = state.macro.approval;
    const next = tickWarfare(state);
    expect(next.warfare.ammunition).toBe(0);
    expect(next.warfare.wartimeEconomy).toBe(true);
    expect(next.macro.inflation).toBe(previousInflation + 1.5);
    expect(next.macro.approval).toBe(previousApproval - 1);
  });

  it('giữ tương thích save v4.1 thiếu warfare qua bốn quý và lượt endTurn', () => {
    let oldSave = initial();
    oldSave.version = 4.1;
    delete (oldSave as typeof oldSave & { warfare?: unknown }).warfare;
    const imported = importSaveFromJson(JSON.stringify(oldSave));
    expect(imported.ok).toBe(true);
    let state: GameState;
    state = startRegionalWar(imported.state!, startInput);

    for (let quarter = 0; quarter < 4; quarter += 1) {
      state = endTurn(state);
      const roundTripped = importSaveFromJson(exportSaveToJson(state));
      expect(roundTripped.ok).toBe(true);
      state = roundTripped.state!;
      expect(state.warfare?.phase).toBe('front');
      expect(state.warfare?.turnsAtWar).toBe(quarter + 1);
      expect(state.warfare?.conflictLevel).toBe('border_limited');
    }
  });
});

