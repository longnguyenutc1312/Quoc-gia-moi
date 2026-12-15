import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { REGION_NAME_POOLS } from '@/data/namingPools';
import { createInitialRegions, REGIONS } from '@/data/regions';
import { createRng } from '@/engine/core/rng';
import { createInitialState } from './createInitialState';
import { generatePartyName, generateRegionNames, validatePartyName } from './nameGenerator';
import type { Party, RegimeId } from '@/types';

const ALL_IDEOLOGIES: Party['ideology'][] = [
  'left',
  'centerLeft',
  'center',
  'centerRight',
  'right',
  'nationalist',
  'regional',
  'proMother',
];

const FUZZ_REGIMES: RegimeId[] = [
  'parliamentary',
  'constitutionalMonarchy',
  'theocracy',
  'presidential',
];

function checkConflictRulesOnFullName(
  fullName: string,
  ideology: Party['ideology'],
  regime: RegimeId,
): boolean {
  const tokens = fullName.trim().toLowerCase().split(/\s+/);
  // Không có token lặp lại liền kề hoặc trùng bất kỳ từ nào trong 2 phần cuối
  if (tokens.length >= 2 && tokens[tokens.length - 1] === tokens[tokens.length - 2]) {
    return false;
  }

  // Kiểm tra 6 quy tắc cấm ghép chéo
  const lower = fullName.toLowerCase();
  const hasAny = (list: string[]) => list.some((t) => lower.includes(t.toLowerCase()));

  if (
    (ideology === 'left' || hasAny(['Lao động', 'Công nông', 'Cách mạng'])) &&
    hasAny(['Hoàng gia', 'Bảo hoàng', 'Vương quốc', 'Trung quân'])
  ) {
    return false;
  }

  if (
    (ideology === 'right' || hasAny(['Bảo thủ', 'Truyền thống'])) &&
    hasAny(['Cách mạng', 'Đổi mới', 'Cấp tiến'])
  ) {
    return false;
  }

  if (
    hasAny(['Thánh đạo', 'Giáo hội', 'Tín ngưỡng']) &&
    hasAny(['Thị trường', 'Tự do', 'Công nông'])
  ) {
    return false;
  }

  if (
    (ideology === 'regional' || hasAny(['Tự trị', 'Bản địa'])) &&
    hasAny(['Thống nhất', 'Toàn vẹn', 'Quốc gia'])
  ) {
    return false;
  }

  if (
    (ideology === 'proMother' || hasAny(['Phục quốc', 'Cố quốc'])) &&
    hasAny(['Độc lập', 'Chủ quyền', 'Tự trị'])
  ) {
    return false;
  }

  if (regime === 'constitutionalMonarchy' && ideology === 'left' && hasAny(['Hoàng gia', 'Bảo hoàng', 'Vương quốc'])) {
    return false;
  }

  return true;
}

describe('Procedural Naming Engine (nameGenerator)', () => {
  it('kho địa danh có đủ 32 mục (8 mỗi loại địa hình)', () => {
    expect(REGION_NAME_POOLS.coastal).toHaveLength(8);
    expect(REGION_NAME_POOLS.highland).toHaveLength(8);
    expect(REGION_NAME_POOLS.plains).toHaveLength(8);
    expect(REGION_NAME_POOLS.valley_mineral).toHaveLength(8);
  });

  it('tính xác định: cùng seed và cùng setup sinh ra bộ tên vùng và đảng phái giống hệt nhau; khác seed sinh khác', () => {
    const baseSetup = { ...NATION_PRESETS[0].setup, seed: 4242, capital: 'Thăng Long' };
    const stateA = createInitialState(baseSetup);
    const stateB = createInitialState(baseSetup);
    const stateOther = createInitialState({ ...baseSetup, seed: 987654 });

    expect(stateA.regions).toEqual(stateB.regions);
    expect(stateA.legislature.parliament.parties.map((p) => p.name)).toEqual(
      stateB.legislature.parliament.parties.map((p) => p.name),
    );

    const namesA = Object.values(stateA.regions).map((r) => r.name);
    const namesOther = Object.values(stateOther.regions).map((r) => r.name);
    expect(namesA).not.toEqual(namesOther);
  });

  it('6 vùng không trùng tên, vùng Thủ đô chứa tên capital, và 2 vùng bản sắc không trùng nhau', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const regions = generateRegionNames(seed * 7919, 'Tân Đô');
      const allNames = Object.values(regions).map((r) => r.name);
      const allShortNames = Object.values(regions).map((r) => r.shortName);

      expect(new Set(allNames).size).toBe(6);
      expect(new Set(allShortNames).size).toBe(6);
      expect(regions.capitalRegion.name).toContain('Tân Đô');
      expect(regions.capitalRegion.shortName).toContain('Tân Đô');
      expect(regions.northMountain.rawName).not.toBe(regions.westHighland.rawName);
    }
  });

  it('validatePartyName chặn đúng cả 6 quy tắc cấm ghép chéo', () => {
    expect(validatePartyName('Đảng', 'Dân chủ', 'Dân chủ', 'center', 'parliamentary')).toBe(false);
    expect(validatePartyName('Đảng', 'Lao động', 'Hoàng gia', 'left', 'constitutionalMonarchy')).toBe(false);
    expect(validatePartyName('Đảng', 'Bảo thủ', 'Cách mạng', 'right', 'presidential')).toBe(false);
    expect(validatePartyName('Hội', 'Thị trường', 'Thánh đạo', 'centerRight', 'theocracy')).toBe(false);
    expect(validatePartyName('Liên minh', 'Tự trị', 'Thống nhất', 'regional', 'parliamentary')).toBe(false);
    expect(validatePartyName('Hội', 'Phục quốc', 'Độc lập', 'proMother', 'presidential')).toBe(false);

    expect(validatePartyName('Liên minh', 'Tự trị', 'Vân Lĩnh', 'regional', 'parliamentary')).toBe(true);
    expect(validatePartyName('Đảng', 'Lao động', 'Lập hiến', 'left', 'constitutionalMonarchy')).toBe(true);
  });

  it('fuzz test 200 seeds × 4 chính thể: 100% tên đảng hợp lệ, không trùng lặp, đảng regional khớp vùng bản sắc', () => {
    const basePreset = NATION_PRESETS[0].setup;

    for (let s = 1; s <= 200; s++) {
      const seed = s * 104729;
      for (const regime of FUZZ_REGIMES) {
        // 1. Kiểm tra qua createInitialState (với PR để có đủ cả đảng regional)
        const state = createInitialState({
          ...basePreset,
          seed,
          regime,
          electoralSystem: 'pr',
        });

        const identityRawNames = REGIONS.filter((r) => r.hasIdentity).map((r) => {
          const regionState = state.regions[r.id];
          return regionState.shortName ?? regionState.name;
        });

        const parties = state.legislature.parliament.parties;
        const partyNames = parties.map((p) => p.name);
        expect(new Set(partyNames).size).toBe(partyNames.length);

        for (const party of parties) {
          expect(checkConflictRulesOnFullName(party.name, party.ideology, regime)).toBe(true);
          if (party.ideology === 'regional') {
            expect(identityRawNames.some((raw) => party.name.includes(raw))).toBe(true);
          }
        }

        // 2. Kiểm tra trực tiếp generatePartyName trên toàn bộ 8 hệ tư tưởng
        const rng = createRng(seed ^ 0x12345);
        const used = new Set<string>();
        for (const ideology of ALL_IDEOLOGIES) {
          const generated = generatePartyName(ideology, regime, rng, used, identityRawNames);
          expect(generated.trim().length).toBeGreaterThan(0);
          expect(checkConflictRulesOnFullName(generated, ideology, regime)).toBe(true);
        }
        expect(used.size).toBe(ALL_IDEOLOGIES.length);
      }
    }
  });

  it('giữ tương thích ngược cho createInitialRegions khi không truyền tên sinh động', () => {
    const legacyRegions = createInitialRegions('unitary');
    expect(Object.keys(legacyRegions)).toHaveLength(6);
    expect(legacyRegions.capitalRegion.name).toBe('Vùng Thủ đô');
  });
});
