import type { GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { ensurePhase6State } from './phase6Defaults';

export interface ResourcesClimateTickResult {
  state: GameState;
  resExtracted: number;
  resRevenue: number;
  dutchDiseaseActive: boolean;
  dutchDiseaseTechPenalty: number;
  energyGap: number;
  shortageRatio: number;
  energyGdpPenalty: number;
  cbamActive: boolean;
  cbamPenalty: number;
  disasterTriggered: boolean;
  nuclearAccident: boolean;
}

export function activateSovereignWealthFund(state: GameState): { ok: boolean; state: GameState; error?: string } {
  if (state.resources.politicalCapital < 8) return { ok: false, state, error: 'Cần 8 Vốn Chính trị để thành lập quỹ.' };
  const next = ensurePhase6State(state);
  if (next.resourcesClimate!.swfActive) return { ok: false, state, error: 'Quỹ Tài sản Quốc gia đã hoạt động.' };
  next.resources.politicalCapital = round1(next.resources.politicalCapital - 8);
  next.resourcesClimate!.swfActive = true;
  return { ok: true, state: next };
}

export function emergencySovereignWealthWithdrawal(state: GameState): { ok: boolean; state: GameState; error?: string } {
  const next = ensurePhase6State(state);
  const rc = next.resourcesClimate!;
  const balance = rc.swfBalance ?? 0;
  if (!rc.swfActive || balance <= 0) return { ok: false, state, error: 'Quỹ chưa có số dư để rút.' };
  if (next.resources.treasury > next.economy.annualRevenueBaseline * 0.05) return { ok: false, state, error: 'Chỉ được rút khẩn cấp khi ngân sách gần cạn.' };
  const withdrawal = round2(balance * 0.25);
  rc.swfBalance = round2(balance - withdrawal);
  rc.swfRuleBroken = true;
  next.resources.treasury = round2(next.resources.treasury + withdrawal);
  next.core.ruleOfLaw = Math.max(0, next.core.ruleOfLaw - 5);
  next.core.diplomacy = Math.max(0, next.core.diplomacy - 5);
  next.macro.inflation = round2(next.macro.inflation + 2);
  return { ok: true, state: next };
}

/**
 * Mô phỏng Tài nguyên Chiến lược, Bệnh Hà Lan, An ninh Năng lượng (3 nguồn) & Biến đổi Khí hậu / CBAM.
 */
export function tickResourcesClimate(state: GameState): ResourcesClimateTickResult {
  const next = ensurePhase6State(state);
  const rc = next.resourcesClimate!;
  const levers = next.macroLevers!;
  const ind = next.industrial!;

  const gdpQ = Math.max(25, next.macro.gdp / BALANCE.QUARTERS_PER_YEAR);
  const gGreen = gdpQ * clamp(levers.programSpending.green, 0, 0.15);

  // 1. Khai thác tài nguyên & Bệnh Hà Lan
  const resExtracted = round2(
    rc.resStock > 0 ? Math.min(rc.resStock, 2.5 * clamp(rc.resExploit, 0, 1)) : 0,
  );
  rc.resStock = round1(Math.max(0, rc.resStock - resExtracted));
  const resRevenue = round2(resExtracted * 4.0);

  const swfTransfer = rc.swfActive ? round2(resRevenue * 0.6) : 0;
  if (rc.swfActive) {
    rc.swfBalance = round2((rc.swfBalance ?? 0) * 1.012 + swfTransfer);
    const annualizedReturn = round2((rc.swfBalance ?? 0) * 0.0075);
    next.resources.treasury = round2(next.resources.treasury + annualizedReturn);
  }

  const dutchDiseaseActive = resRevenue / gdpQ > 0.15;
  const diseaseIntensity = rc.swfActive ? 0.3 : 1;
  let dutchDiseaseTechPenalty = 0;
  if (dutchDiseaseActive) {
    levers.exchangeRate = round2(clamp(levers.exchangeRate + 0.05 * diseaseIntensity, 0.6, 1.6));
    dutchDiseaseTechPenalty = -0.8 * diseaseIntensity;
    next.macro.corruption = round1(clamp(next.macro.corruption + 1.5 * diseaseIntensity, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 1.5 * diseaseIntensity, 0, 100));
  }

  // 2. An ninh Năng lượng (3 nguồn: fossil / renewable / nuclear)
  // Compute clusters create real near-term power demand before productivity matures.
  const aiComputeDemand = ind.coreTech >= 35
    ? next.macro.gdp * (ind.aiRegulation === 'laissezFaire' ? 0.006 : 0.003) * (ind.coreTech / 100)
    : 0;
  rc.energyDemand = round1(next.macro.gdp * 0.1 + aiComputeDemand);
  const baseSupply = next.macro.gdp * 0.095;
  const importMultiplier = 1 + clamp(rc.energyImport, 0, 1) * 0.25;

  let mixSupplyFactor = 1.05; // fossil: rẻ, cung dồi dào
  if (rc.energyMix === 'renewable') {
    // Tái tạo phụ thuộc đầu tư xanh và độ ổn định lưới điện từ Core_Tech
    const techStability = 0.85 + (ind.coreTech / 100) * 0.25;
    mixSupplyFactor = techStability + (gGreen / gdpQ) * 4.0;
  } else if (rc.energyMix === 'nuclear') {
    if (rc.nuclearBuildTurnsLeft > 0) {
      rc.nuclearBuildTurnsLeft -= 1;
      mixSupplyFactor = 0.88; // đang xây dựng nhà máy hạt nhân
    } else {
      mixSupplyFactor = 1.28; // nguồn cung lớn & ổn định
    }
  }

  let computedSupply = baseSupply * importMultiplier * mixSupplyFactor;

  // Rủi ro phụ thuộc nhập khẩu năng lượng khi bị cấm vận
  if (rc.energyImport > 0.5 && next.diplomacy.sanctions.length > 0) {
    computedSupply *= 0.6;
  }

  rc.energySupply = round1(Math.max(10, computedSupply));
  const energyGap = round1(Math.max(0, rc.energyDemand - rc.energySupply));
  const shortageRatio =
    rc.energyDemand > 0 ? round2(clamp(energyGap / rc.energyDemand, 0, 1)) : 0;

  let energyGdpPenalty = 0;
  if (energyGap > 0) {
    // Quy đổi sang %/năm cho gdp.ts (tối đa -5%/năm nếu thiếu điện nghiêm trọng)
    energyGdpPenalty = round2(-5.0 * shortageRatio);
    next.population.citizens.satisfaction = round1(
      clamp(next.population.citizens.satisfaction - 6.0 * shortageRatio, 0, 100),
    );
  }

  // Sự cố hạt nhân hiếm gặp nếu vận hành hạt nhân khi tham nhũng cao & pháp quyền thấp
  let nuclearAccident = false;
  if (
    rc.energyMix === 'nuclear' &&
    rc.nuclearBuildTurnsLeft === 0 &&
    next.macro.corruption > 65 &&
    next.core.ruleOfLaw < 35
  ) {
    const rollNuc = nextFloat(next.rngState);
    next.rngState = rollNuc.nextState;
    if (rollNuc.value < 0.12) {
      nuclearAccident = true;
      rc.climateRisk = round1(clamp(rc.climateRisk + 18, 0, 100));
      next.population.citizens.satisfaction = round1(
        clamp(next.population.citizens.satisfaction - 12, 0, 100),
      );
      next.core.diplomacy = round1(clamp(next.core.diplomacy - 8, 0, 100));
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'economy' as const,
          text: 'CẢNH BÁO: Sự cố an toàn tại nhà máy điện hạt nhân do quản lý yếu kém!',
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  // 3. Tỷ trọng Năng lượng Xanh (0–100) & Rủi ro Khí hậu (0–100)
  const green01Prev = clamp(rc.greenRatio / 100, 0, 1);
  const mixGreenDrift =
    rc.energyMix === 'renewable'
      ? 0.025
      : rc.energyMix === 'nuclear' && rc.nuclearBuildTurnsLeft === 0
        ? 0.015
        : -0.008;
  const green01Next = clamp(
    green01Prev + 1.2 * (gGreen / gdpQ) + mixGreenDrift,
    0,
    1,
  );
  rc.greenRatio = round1(green01Next * 100);

  const fossilImpact =
    next.macro.gdp * 0.002 * (1 - green01Next) + 0.5 * rc.resExploit;
  rc.climateRisk = round1(
    clamp(rc.climateRisk + fossilImpact - 15.0 * (gGreen / gdpQ), 0, 100),
  );

  // 4. Thuế Biên giới Carbon (CBAM) khi Green_Ratio < 30% & có FTA/WTO
  const hasFta =
    next.diplomacy.organizations.wto?.status === 'member' ||
    Object.values(next.diplomacy.nations).some((n) => n.tradeOpen);
  const cbamActive = rc.greenRatio < 30 && hasFta;
  let cbamPenalty = 0;
  if (cbamActive) {
    const baseRev = next.economy.lastReport
      ? Object.values(next.economy.lastReport.revenue).reduce((a, b) => a + b, 0)
      : next.economy.annualRevenueBaseline / BALANCE.QUARTERS_PER_YEAR;
    cbamPenalty = round2(baseRev * (0.1 * (0.3 - green01Next)));
    next.core.diplomacy = round1(clamp(next.core.diplomacy - 2.0, 0, 100));
  }

  // 5. Kích hoạt Thiên tai nếu Climate_Risk > 40
  let disasterTriggered = false;
  if (rc.climateRisk > 40) {
    const probDisaster = clamp((rc.climateRisk - 40) / 100, 0, 0.5);
    const roll = nextFloat(next.rngState);
    next.rngState = roll.nextState;
    if (roll.value < probDisaster) {
      disasterTriggered = true;
      const emergencyCost = round1(gdpQ * 0.05);
      next.resources.treasury = round1(Math.max(0, next.resources.treasury - emergencyCost));
      next.territory.land = round1(clamp(next.territory.land - 5, 0, 100));
      next.population.citizens.satisfaction = round1(
        clamp(next.population.citizens.satisfaction - 6, 0, 100),
      );
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'economy' as const,
          text: `Thiên tai nghiêm trọng do biến đổi khí hậu (Rủi ro ${rc.climateRisk}%): thiệt hại ${emergencyCost} tỷ ngân sách và -5% kiểm soát đất liền.`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  next.core = refreshCoreStats(next.core, next.population, next.territory);

  return {
    state: next,
    resExtracted,
    resRevenue: round2(resRevenue - swfTransfer),
    dutchDiseaseActive,
    dutchDiseaseTechPenalty,
    energyGap,
    shortageRatio,
    energyGdpPenalty,
    cbamActive,
    cbamPenalty,
    disasterTriggered,
    nuclearAccident,
  };
}
