import type { FlagConfig, GameState } from '@/types';
import { isInfraCompleted } from '@/engine/economy/infrastructure';
import { resolveTheme } from '@/theme/themes';
import type { PixelBadgeId } from './badges';

export type SkyMode = 'clear' | 'smog' | 'martial' | 'golden';
export type EnergyVisualType = 'fossil' | 'renewable' | 'nuclear';
export type HousingTier = 'slum' | 'standard' | 'modern';
export type PrestigeTier = 1 | 2 | 3 | 4;

export type MilestoneId =
  | 'silicon_shield'
  | 'sovereign_wealth_fund'
  | 'un_member'
  | 'exile_restoration'
  | 'decacorn'
  | 'green_powerhouse'
  | 'diplomatic_master';

export interface NationMilestone {
  id: MilestoneId;
  label: string;
  description: string;
  badgeId: PixelBadgeId;
}

export interface NationVisualState {
  skyMode: SkyMode;
  energyType: EnergyVisualType;
  skyscraperCount: number; // 0..5
  hasSiliconHub: boolean;
  housingTier: HousingTier;
  hasHighSpeedRail: boolean;
  hasMegaPort: boolean;
  unrestVisual: boolean;
  flagColors: [string, string, string];
  flagLayout: FlagConfig['layout'];
  prestigeTier: PrestigeTier;
  prestigeLabel: string;
  partnerFlagCount: number; // 0..4
  strategicPartnerCount: number;
  unicornCount: number;
  diplomaticFlightActive: boolean;
  unlockedMilestones: NationMilestone[];
  activeLandmarks: string[];
}

function isPolicyActive(state: GameState, id: string): boolean {
  const enacted = state.policies.enacted[id];
  return Boolean(enacted && enacted.active);
}

function hasActiveTreaty(state: GameState, templateId: string): boolean {
  return Boolean(
    state.diplomacy.activeTreaties?.some(
      (t) => t.templateId === templateId && !t.suspended,
    ),
  );
}

export function deriveNationVisuals(state: GameState): NationVisualState {
  const energyType: EnergyVisualType = state.resourcesClimate?.energyMix ?? 'fossil';
  const climateRisk = state.resourcesClimate?.climateRisk ?? 0;
  const cleanGridCompleted = isInfraCompleted(state, 'cleanGridHub');
  const greenRatio = (state.resourcesClimate?.greenRatio ?? 30) + (cleanGridCompleted ? 15 : 0);
  const theme = resolveTheme(state);

  // 1. Sky Mode
  let skyMode: SkyMode = 'clear';
  if (
    state.status === 'victory' ||
    state.outcome?.kind === 'victory' ||
    state.legacy?.futureOutcome === 'GOLDEN_AGE'
  ) {
    skyMode = 'golden';
  } else if (theme === 'martial') {
    skyMode = 'martial';
  } else if (climateRisk >= 45 || (energyType === 'fossil' && greenRatio < 25)) {
    skyMode = 'smog';
  }

  // 2. Skyscrapers (0..5)
  const gdp = state.macro.gdp;
  const gdpTier = gdp >= 1200 ? 3 : gdp >= 600 ? 2 : gdp >= 250 ? 1 : 0;
  const unicorns = state.industrial?.unicorns ?? 0;
  const decacornCount =
    state.industrial?.unicornCompanies?.filter((c) => c.tier === 'decacorn').length ?? 0;
  const unicornBonus = unicorns >= 3 || decacornCount > 0 ? 2 : unicorns >= 1 ? 1 : 0;
  const skyscraperCount = Math.min(5, Math.max(0, gdpTier + unicornBonus));

  // 3. Silicon Hub
  const hasSiliconHub =
    (state.industrial?.coreTech ?? 0) >= 75 ||
    Boolean(state.industrial?.siliconShieldActive);

  // 4. Housing Tier
  const housingMultiple = state.demographics?.housingMultiple ?? 6;
  const housingPolicy = state.demographics?.housingPolicy;
  let housingTier: HousingTier = 'standard';
  if (housingMultiple >= 9 || state.macro.stability < 40) {
    housingTier = 'slum';
  } else if (
    housingPolicy === 'viennaSocial' ||
    housingPolicy === 'singaporeHdb' ||
    housingPolicy === 'tokyoZoning'
  ) {
    housingTier = 'modern';
  }

  // 5. High-Speed Rail
  const hasHighSpeedRail =
    gdp >= 450 ||
    hasActiveTreaty(state, 'tiedInfraCredit') ||
    isPolicyActive(state, 'fin_b1_t1') ||
    isPolicyActive(state, 'fin_b1_t3') ||
    isPolicyActive(state, 'int_b1_t3') ||
    isInfraCompleted(state, 'metroRail') ||
    isInfraCompleted(state, 'northSouthExpressway');

  // 6. Mega Port
  const openTradeCount = Object.values(state.diplomacy.nations).filter(
    (n) => n.tradeOpen,
  ).length;
  const hasMegaPort =
    state.core.diplomacy >= 65 ||
    state.diplomacy.organizations.wto?.status === 'member' ||
    hasActiveTreaty(state, 'regionalFortressFta') ||
    hasActiveTreaty(state, 'greenEconomicPartnership') ||
    openTradeCount >= 3 ||
    isInfraCompleted(state, 'deepWaterPort');

  // 7. Unrest Visual
  const unrestVisual = state.macro.stability < 35;

  // 8. Flag
  const flagColors: [string, string, string] = [
    state.setup.flag.colors[0] ?? '#dc2626',
    state.setup.flag.colors[1] ?? '#facc15',
    state.setup.flag.colors[2] ?? '#1e3a8a',
  ];
  const flagLayout = state.setup.flag.layout;

  // 9. Unlocked Milestones
  const unlockedMilestones: NationMilestone[] = [];

  if (hasSiliconHub) {
    unlockedMilestones.push({
      id: 'silicon_shield',
      label: 'Lá chắn Silicon',
      description: 'Công nghệ lõi đạt chuẩn chiến lược (>= 75), hình thành tổ hợp bán dẫn quốc gia.',
      badgeId: 'milestone_silicon',
    });
  }

  if (
    Boolean(state.resourcesClimate?.swfActive) ||
    (state.resourcesClimate?.swfBalance ?? 0) > 0
  ) {
    unlockedMilestones.push({
      id: 'sovereign_wealth_fund',
      label: 'Quỹ Tài sản Quốc gia',
      description: 'Thiết lập quỹ dự trữ tài sản chiến lược bảo vệ ngân sách cho thế hệ tương lai.',
      badgeId: 'milestone_swf',
    });
  }

  if (state.diplomacy.organizations.un?.status === 'member') {
    unlockedMilestones.push({
      id: 'un_member',
      label: 'Gia nhập Hội đồng Liên quốc gia',
      description: 'Quốc gia được công nhận chính thức tại diễn đàn đa phương cao nhất thế giới.',
      badgeId: 'milestone_un',
    });
  }

  if (
    state.log.some(
      (entry) => entry.category === 'exile' && entry.text.includes('PHỤC QUỐC THÀNH CÔNG'),
    )
  ) {
    unlockedMilestones.push({
      id: 'exile_restoration',
      label: 'Phục quốc từ Lưu vong',
      description: 'Trở về nắm giữ chính quyền sau giai đoạn hoạt động lưu vong.',
      badgeId: 'milestone_exile',
    });
  }

  if (decacornCount > 0 || unicorns >= 5) {
    unlockedMilestones.push({
      id: 'decacorn',
      label: 'Siêu Kỳ lân',
      description: 'Hệ sinh thái đổi mới sáng tạo sản sinh tập đoàn công nghệ tầm cỡ Siêu Kỳ lân.',
      badgeId: 'milestone_decacorn',
    });
  }

  if (
    (energyType === 'renewable' && greenRatio >= 55) ||
    greenRatio >= 65
  ) {
    unlockedMilestones.push({
      id: 'green_powerhouse',
      label: 'Cường quốc Năng lượng Xanh',
      description: 'Chuyển dịch thành công sang nguồn năng lượng sạch bền vững.',
      badgeId: 'milestone_green',
    });
  }

  const activeTreatyCount =
    state.diplomacy.activeTreaties?.filter((t) => !t.suspended).length ?? 0;
  if (state.core.diplomacy >= 75 || activeTreatyCount >= 3) {
    unlockedMilestones.push({
      id: 'diplomatic_master',
      label: 'Bậc thầy Ngoại giao',
      description: 'Thiết lập mạng lưới hiệp ước và vị thế quốc tế vững mạnh.',
      badgeId: 'milestone_diplomacy',
    });
  }

  // 9b. Prestige Tier (4 Tầng Vị thế Quốc gia)
  const diplomacy = state.core.diplomacy ?? 0;
  const coreTech = state.industrial?.coreTech ?? 0;
  const recognitionLevel = state.diplomacy.recognitionLevel ?? 'unrecognized';
  const strategicPartnerCount = Object.values(state.diplomacy.nations).filter(
    (n) => n.partnershipTier === 'strategic' || n.partnershipTier === 'csp',
  ).length;
  const partnerFlagCount = Math.min(4, strategicPartnerCount);

  let prestigeTier: PrestigeTier = 1;
  if (
    diplomacy < 40 ||
    recognitionLevel === 'unrecognized' ||
    recognitionLevel === 'adHoc'
  ) {
    prestigeTier = 1;
  } else if (
    diplomacy >= 85 ||
    (coreTech >= 75 && (unicorns > 0 || decacornCount > 0))
  ) {
    prestigeTier = 4;
  } else if (
    diplomacy >= 65 ||
    strategicPartnerCount >= 2 ||
    unicorns >= 2 ||
    decacornCount > 0
  ) {
    prestigeTier = 3;
  } else {
    prestigeTier = 2;
  }

  const PRESTIGE_LABELS: Record<PrestigeTier, string> = {
    1: 'Quốc gia Non trẻ',
    2: 'Quốc gia Đang vươn lên',
    3: 'Cường quốc Khu vực',
    4: 'Siêu cường Toàn cầu',
  };
  const prestigeLabel = PRESTIGE_LABELS[prestigeTier];
  const diplomaticFlightActive = prestigeTier >= 3 || activeTreatyCount > 0;

  // 10. Active Landmarks (for caption chips)
  const activeLandmarks: string[] = ['Phủ Nguyên thủ'];

  if (energyType === 'renewable') {
    activeLandmarks.push('Tuabin gió & Pin mặt trời');
  } else if (energyType === 'nuclear') {
    activeLandmarks.push('Nhà máy Điện hạt nhân');
  } else {
    activeLandmarks.push('Nhà máy Nhiệt điện');
  }

  if (skyscraperCount > 0) {
    activeLandmarks.push(
      skyscraperCount >= 4 ? `Khu Tài chính (${skyscraperCount} Tháp Kỳ lân)` : `Cao ốc Đô thị (${skyscraperCount})`,
    );
  }

  if (hasSiliconHub) {
    activeLandmarks.push('Khu Bán dẫn Silicon');
  }

  if (housingTier === 'modern') {
    activeLandmarks.push('Khu Đô thị Hiện đại');
  } else if (housingTier === 'slum') {
    activeLandmarks.push('Khu Nhà ở Tự phát');
  } else {
    activeLandmarks.push('Khu Dân cư');
  }

  if (hasHighSpeedRail) {
    activeLandmarks.push('Đường sắt Cao tốc');
  }

  if (prestigeTier >= 3) {
    activeLandmarks.push('Cầu Dây văng Hiện đại');
  }

  if (prestigeTier === 4) {
    activeLandmarks.push('Tháp Biểu tượng Quốc gia');
  }

  if (hasMegaPort) {
    activeLandmarks.push('Cảng Biển Quốc tế');
  }

  if (unrestVisual) {
    activeLandmarks.push('Cảnh báo Bất ổn');
  }

  return {
    skyMode,
    energyType,
    skyscraperCount,
    hasSiliconHub,
    housingTier,
    hasHighSpeedRail,
    hasMegaPort,
    unrestVisual,
    flagColors,
    flagLayout,
    prestigeTier,
    prestigeLabel,
    partnerFlagCount,
    strategicPartnerCount,
    unicornCount: unicorns,
    diplomaticFlightActive,
    unlockedMilestones,
    activeLandmarks,
  };
}
