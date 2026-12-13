import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data/presets';
import type { NationSetup } from '@/types';
import { getCompatibilityMap, reconcileSetup, validateSetup } from './validateSetup';

function makeBaseSetup(): NationSetup {
  return {
    ...NATION_PRESETS[0].setup,
    seed: 12345,
  };
}

describe('validateSetup', () => {
  it('chấp nhận toàn bộ 4 preset mẫu', () => {
    for (const preset of NATION_PRESETS) {
      const result = validateSetup({ ...preset.setup, seed: 42 });
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    }
  });

  it('chặn chuyên chế đi kèm bầu cử tự do hoặc Tòa án độc lập', () => {
    const setup: NationSetup = {
      ...makeBaseSetup(),
      regime: 'militaryJunta',
      electoralSystem: 'fptp',
      constitutionalReview: 'independentCourt',
    };
    const res = validateSetup(setup);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'AUTHORITARIAN_WITH_FREE_ELECTION')).toBe(true);
    expect(res.errors.some((e) => e.code === 'AUTHORITARIAN_INDEPENDENT_COURT')).toBe(true);
  });

  it('chặn Đại cử tri đoàn khi đi kèm Cộng hòa Đại nghị', () => {
    const setup: NationSetup = {
      ...makeBaseSetup(),
      regime: 'parliamentary',
      electoralSystem: 'electoralCollege',
    };
    const res = validateSetup(setup);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'ELECTORAL_COLLEGE_REGIME_MISMATCH')).toBe(true);
  });

  it('chặn Liên minh Quốc gia kết hợp Quân chủ chuyên chế', () => {
    const setup: NationSetup = {
      ...makeBaseSetup(),
      stateStructure: 'confederation',
      regime: 'absoluteMonarchy',
      electoralSystem: 'none',
      constitutionalReview: 'dependentCourt',
    };
    const res = validateSetup(setup);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'CONFEDERATION_AUTOCRACY_CONFLICT')).toBe(true);
  });

  it('chặn mục tiêu survival khi không ở chế độ Newborn', () => {
    const setup: NationSetup = {
      ...makeBaseSetup(),
      gameMode: 'standard',
      scenario: null,
      victoryGoal: 'survival',
    };
    const res = validateSetup(setup);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.code === 'SURVIVAL_REQUIRES_NEWBORN')).toBe(true);
  });

  it('reconcileSetup tự đồng bộ lựa chọn phụ thuộc khi đổi sang chính thể chuyên chế', () => {
    const base = makeBaseSetup();
    const next = reconcileSetup(base, { regime: 'oneParty' });
    expect(next.electoralSystem).toBe('none');
    expect(next.constitutionalReview).toBe('dependentCourt');
    expect(validateSetup(next).valid).toBe(true);
  });

  it('getCompatibilityMap đánh dấu disabled đúng cho chế độ quân sự', () => {
    const setup = reconcileSetup(makeBaseSetup(), { regime: 'militaryJunta' });
    const compat = getCompatibilityMap(setup);
    expect(compat.electoralSystems.fptp.disabled).toBe(true);
    expect(compat.electoralSystems.none.disabled).toBe(false);
    expect(compat.constitutionalReviews.independentCourt.disabled).toBe(true);
  });
});
