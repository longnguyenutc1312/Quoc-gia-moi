import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { LEGACY_ARCHETYPES } from '@/data/legacyArchetypes';
import { createInitialState } from '@/engine/setup/createInitialState';
import { BADGE_PALETTE, PIXEL_BADGES } from './badges';
import { deriveNationVisuals } from './sceneState';

describe('pixelArt — sceneState & badges', () => {
  const baseSetup = { ...NATION_PRESETS[0].setup, seed: 4242, randomizeWorld: false };

  it('deriveNationVisuals phản ánh đúng energyMix, coreTech, Kỳ lân, ổn định và nhà ở', () => {
    const state = createInitialState(baseSetup);

    // 1. Năng lượng tái tạo + công nghệ lõi >= 75 + siêu kỳ lân + nhà ở hiện đại
    state.resourcesClimate = {
      resStock: 70,
      resExploit: 0.2,
      energyMix: 'renewable',
      energyDemand: 100,
      energySupply: 110,
      energyImport: 0,
      greenRatio: 68,
      climateRisk: 18,
      nuclearBuildTurnsLeft: 0,
      swfActive: true,
      swfBalance: 45,
    };
    state.industrial = {
      fdiStock: 120,
      unicorns: 4,
      unicornCompanies: [
        {
          id: 'u1',
          name: 'VietChip',
          sector: 'semiconductor',
          valuation: 18,
          tier: 'decacorn',
          satisfaction: 85,
        },
      ],
      coreTech: 82,
      siliconShieldActive: true,
      techTransfer: 1,
      antitrust: 0.4,
    };
    state.macro.gdp = 720;
    state.macro.stability = 78;
    state.core.diplomacy = 80;
    state.diplomacy.organizations.un = { id: 'un', status: 'member' };
    state.demographics = {
      young: 10,
      working: 25,
      elderly: 5,
      tfr: 1.9,
      eduQuality: 80,
      retireAge: 62,
      immigrationPolicy: 0.2,
      stage: 'demographicDividend',
      housingMultiple: 4.5,
      housingPolicy: 'singaporeHdb',
    };
    state.log = [
      {
        turn: 12,
        category: 'exile',
        text: 'PHỤC QUỐC THÀNH CÔNG (Cách mạng Nhung)! Bạn chính thức trở lại điều hành quốc gia.',
      },
      ...state.log,
    ];

    const visuals = deriveNationVisuals(state);
    expect(visuals.skyMode).toBe('clear');
    expect(visuals.energyType).toBe('renewable');
    expect(visuals.hasSiliconHub).toBe(true);
    expect(visuals.skyscraperCount).toBe(4); // gdpTier(2) + unicornBonus(2)
    expect(visuals.housingTier).toBe('modern');
    expect(visuals.hasHighSpeedRail).toBe(true);
    expect(visuals.hasMegaPort).toBe(true);
    expect(visuals.unrestVisual).toBe(false);
    expect(visuals.flagColors).toEqual(state.setup.flag.colors);

    const milestoneIds = visuals.unlockedMilestones.map((m) => m.id);
    expect(milestoneIds).toContain('silicon_shield');
    expect(milestoneIds).toContain('sovereign_wealth_fund');
    expect(milestoneIds).toContain('un_member');
    expect(milestoneIds).toContain('exile_restoration');
    expect(milestoneIds).toContain('decacorn');
    expect(milestoneIds).toContain('green_powerhouse');
    expect(milestoneIds).toContain('diplomatic_master');
  });

  it('deriveNationVisuals xử lý đúng nuclear, smog, martial, golden và bất ổn < 35', () => {
    const nuclearState = createInitialState(baseSetup);
    nuclearState.resourcesClimate = {
      resStock: 60,
      resExploit: 0.3,
      energyMix: 'nuclear',
      energyDemand: 100,
      energySupply: 120,
      energyImport: 0,
      greenRatio: 50,
      climateRisk: 52,
      nuclearBuildTurnsLeft: 0,
    };
    nuclearState.macro.stability = 30;
    nuclearState.demographics = {
      young: 8,
      working: 20,
      elderly: 4,
      tfr: 1.6,
      eduQuality: 60,
      retireAge: 62,
      immigrationPolicy: 0,
      stage: 'demographicDividend',
      housingMultiple: 10.5,
      housingPolicy: 'market',
    };

    const nuclearVisuals = deriveNationVisuals(nuclearState);
    expect(nuclearVisuals.energyType).toBe('nuclear');
    expect(nuclearVisuals.skyMode).toBe('smog');
    expect(nuclearVisuals.housingTier).toBe('slum');
    expect(nuclearVisuals.unrestVisual).toBe(true);

    const martialState = createInitialState(baseSetup);
    martialState.judiciary.emergencyActive = true;
    expect(deriveNationVisuals(martialState).skyMode).toBe('martial');

    const victoryState = createInitialState(baseSetup);
    victoryState.status = 'victory';
    expect(deriveNationVisuals(victoryState).skyMode).toBe('golden');
  });

  it('deriveNationVisuals phân loại đúng 4 Tầng Vị thế Quốc gia, partnerFlagCount và diplomaticFlightActive', () => {
    // Cấp 1: Quốc gia Non trẻ (diplomacy < 40 hoặc unrecognized/adHoc)
    const tier1 = createInitialState(baseSetup);
    tier1.core.diplomacy = 32;
    tier1.diplomacy.recognitionLevel = 'deFacto';
    tier1.diplomacy.activeTreaties = [];
    const v1 = deriveNationVisuals(tier1);
    expect(v1.prestigeTier).toBe(1);
    expect(v1.prestigeLabel).toBe('Quốc gia Non trẻ');
    expect(v1.partnerFlagCount).toBe(0);
    expect(v1.diplomaticFlightActive).toBe(false);

    // Dù diplomacy >= 65 nhưng chưa được công nhận chính thức (adHoc) vẫn là Cấp 1
    const tier1Unrecognized = createInitialState(baseSetup);
    tier1Unrecognized.core.diplomacy = 70;
    tier1Unrecognized.diplomacy.recognitionLevel = 'adHoc';
    expect(deriveNationVisuals(tier1Unrecognized).prestigeTier).toBe(1);

    // Cấp 2: Quốc gia Đang vươn lên (diplomacy 40..64, recognized)
    const tier2 = createInitialState(baseSetup);
    tier2.core.diplomacy = 52;
    tier2.diplomacy.recognitionLevel = 'deJure';
    tier2.diplomacy.activeTreaties = [];
    const v2 = deriveNationVisuals(tier2);
    expect(v2.prestigeTier).toBe(2);
    expect(v2.prestigeLabel).toBe('Quốc gia Đang vươn lên');
    expect(v2.diplomaticFlightActive).toBe(false);

    // Cấp 3: Cường quốc Khu vực (diplomacy 65..84 hoặc >= 2 Đối tác Chiến lược)
    const tier3 = createInitialState(baseSetup);
    tier3.core.diplomacy = 55;
    tier3.diplomacy.recognitionLevel = 'deJure';
    const nationKeys = Object.keys(tier3.diplomacy.nations);
    expect(nationKeys.length).toBeGreaterThanOrEqual(2);
    tier3.diplomacy.nations[nationKeys[0]].partnershipTier = 'strategic';
    tier3.diplomacy.nations[nationKeys[1]].partnershipTier = 'csp';
    const v3 = deriveNationVisuals(tier3);
    expect(v3.prestigeTier).toBe(3);
    expect(v3.prestigeLabel).toBe('Cường quốc Khu vực');
    expect(v3.partnerFlagCount).toBe(2);
    expect(v3.diplomaticFlightActive).toBe(true);

    // Cấp 4: Siêu cường Toàn cầu (diplomacy >= 85 hoặc coreTech >= 75 + Kỳ lân)
    const tier4 = createInitialState(baseSetup);
    tier4.core.diplomacy = 88;
    tier4.diplomacy.recognitionLevel = 'deJure';
    nationKeys.slice(0, 5).forEach((k) => {
      tier4.diplomacy.nations[k].partnershipTier = 'strategic';
    });
    const v4 = deriveNationVisuals(tier4);
    expect(v4.prestigeTier).toBe(4);
    expect(v4.prestigeLabel).toBe('Siêu cường Toàn cầu');
    expect(v4.partnerFlagCount).toBe(4); // capped at 4
    expect(v4.diplomaticFlightActive).toBe(true);

    const tier4Tech = createInitialState(baseSetup);
    tier4Tech.core.diplomacy = 60;
    tier4Tech.diplomacy.recognitionLevel = 'deJure';
    tier4Tech.industrial = {
      fdiStock: 100,
      unicorns: 1,
      coreTech: 78,
      siliconShieldActive: true,
      techTransfer: 1,
      antitrust: 0.3,
    };
    expect(deriveNationVisuals(tier4Tech).prestigeTier).toBe(4);
  });

  it('toàn bộ ma trận 16x16 trong badges.ts có kích thước hợp lệ và ký tự màu hợp lệ', () => {
    const validKeys = new Set(Object.keys(BADGE_PALETTE));

    for (const [id, badge] of Object.entries(PIXEL_BADGES)) {
      expect(badge.pixels, `Badge ${id} phải có đúng 16 hàng`).toHaveLength(16);
      badge.pixels.forEach((row, rowIdx) => {
        expect(row, `Badge ${id} hàng ${rowIdx} phải dài 16 ký tự`).toHaveLength(16);
        for (const ch of row) {
          expect(
            ch === '.' || validKeys.has(ch),
            `Badge ${id} hàng ${rowIdx} chứa ký tự màu không hợp lệ: ${ch}`,
          ).toBe(true);
        }
      });
    }

    // Toàn bộ 14 Danh hiệu Sử học đều có huy hiệu pixel riêng
    for (const arch of LEGACY_ARCHETYPES) {
      expect(PIXEL_BADGES[arch.id as keyof typeof PIXEL_BADGES]).toBeDefined();
    }
  });
});
