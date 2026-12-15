import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { resolvePeaceConference, setOccupationPolicy } from './peaceConference';
import { createWarfareDefaults } from './warfareEngine';
import type { PeaceOption } from './types';

const options: PeaceOption[] = ['annexation', 'puppet', 'occupation', 'landForConcessions'];
const factionIds = ['military', 'bureaucracy', 'oligarchs', 'labor', 'middleClass', 'international'] as const;
const expectedMatrix: Record<PeaceOption, Record<(typeof factionIds)[number], number>> = {
  annexation: { military: 25, bureaucracy: 10, oligarchs: -25, labor: -15, middleClass: -20, international: -35 },
  puppet: { military: 10, bureaucracy: 5, oligarchs: -10, labor: -5, middleClass: -5, international: -20 },
  occupation: { military: 15, bureaucracy: -5, oligarchs: -5, labor: -10, middleClass: -5, international: -10 },
  landForConcessions: { military: -15, bureaucracy: 10, oligarchs: 20, labor: 15, middleClass: 20, international: 15 },
};

function stateAtConference() {
  const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 9107 });
  state.warfare = { ...createWarfareDefaults(), phase: 'peaceConference', peaceConferenceAvailable: true };
  return state;
}

describe('peaceConference', () => {
  it('áp dụng đầy đủ ma trận bốn phương án x sáu nhóm lợi ích', () => {
    for (const option of options) {
      const before = stateAtConference();
      const after = resolvePeaceConference(before, option, true);
      for (const factionId of factionIds) {
        const faction = after.factions[factionId];
        const expected = Math.max(0, Math.min(100, before.factions[factionId].approval + expectedMatrix[option][factionId]));
        expect(faction.approval, `${option} / ${factionId}`).toBe(expected);
      }
    }
  });

  it('từ chối đổi đất nếu đối phương chưa chấp thuận và giữ hội nghị mở', () => {
    const before = stateAtConference();
    const after = resolvePeaceConference(before, 'landForConcessions', false);
    expect(after.warfare.phase).toBe('peaceConference');
    expect(after.warfare.peaceConferenceAvailable).toBe(true);
    expect(after.resources.treasury).toBe(before.resources.treasury);
  });

  it('kết thúc hội nghị đúng giai đoạn và lưu phương án đã chọn', () => {
    const peace = resolvePeaceConference(stateAtConference(), 'landForConcessions', true);
    expect(peace.warfare.phase).toBe('peace');
    expect(peace.warfare.postwarPolicy).toBe('landForConcessions');
    expect(peace.warfare.occupiedRegions).toEqual([]);

    for (const option of ['annexation', 'puppet', 'occupation'] as const) {
      const postwar = resolvePeaceConference(stateAtConference(), option);
      expect(postwar.warfare.phase).toBe('postwar');
      expect(postwar.warfare.postwarPolicy).toBe(option);
      expect(postwar.warfare.occupiedRegions).toHaveLength(1);
    }
  });

  it('áp dụng hậu quả pháp lý và cấm vận cho sáp nhập, chọn vùng ngoài do control thấp', () => {
    const before = stateAtConference();
    const targets = Object.values(before.regions).sort((a, b) => a.control - b.control);
    expect(targets.length).toBeGreaterThan(0);
    const highestControl = targets[0].control;
    for (const region of targets) region.control = Math.max(96, region.control);
    const expectedTarget = targets.find((region) => region.control === highestControl) ?? targets[0];
    expectedTarget.control = 40;

    const after = resolvePeaceConference(before, 'annexation');
    expect(after.warfare.stimsonDoctrineLocked).toBe(true);
    expect(after.warfare.sanctionsActive).toBe(true);
    expect(after.warfare.frozenForeignReserves).toBeGreaterThanOrEqual(70);
    expect(after.warfare.swiftDisconnected).toBe(true);
    expect(after.warfare.iccWarrant).toBe(true);
    expect(after.warfare.occupiedRegions[0].regionId).toBe(expectedTarget.id);
    expect(after.warfare.occupiedRegions[0].garrisonPerThousand).toBe(5);
    expect(after.regions[expectedTarget.id].control).toBeGreaterThanOrEqual(75);
  });

  it('chuyển sang hậu chiến khi không tồn tại vùng có quyền kiểm soát dưới ngưỡng', () => {
    const before = stateAtConference();
    for (const region of Object.values(before.regions)) region.control = 100;
    const after = resolvePeaceConference(before, 'occupation');
    expect(after.warfare.phase).toBe('postwar');
    expect(after.warfare.occupiedRegions).toEqual([]);
  });

  it('áp dụng lựa chọn COIN theo chính sách tái thiết hoặc đàn áp', () => {
    const base = resolvePeaceConference(stateAtConference(), 'annexation');
    const regionId = base.warfare.occupiedRegions[0].regionId;
    const initialAlert = base.warfare.internationalAlert;
    const heartsAndMinds = setOccupationPolicy(base, regionId, 'heartsAndMinds');
    expect(heartsAndMinds.warfare.occupiedRegions[0].insurgency).toBe(55);
    expect(heartsAndMinds.resources.treasury).toBeLessThan(base.resources.treasury);

    const hardSuppression = setOccupationPolicy(base, regionId, 'hardSuppression');
    expect(hardSuppression.warfare.occupiedRegions[0].insurgency).toBe(75);
    expect(hardSuppression.warfare.internationalAlert).toBe(initialAlert + 8);
  });
});
