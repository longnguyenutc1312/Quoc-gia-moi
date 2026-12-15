import type { GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { getWorldOrderModifiers } from '@/engine/world/globalOrder';
import { getDoctrineModifiers } from '@/engine/diplomacy/doctrines';
import { getPartnershipFdiMultiplier } from '@/engine/diplomacy/summits';
import { ensurePhase6State } from './phase6Defaults';
import {
  computeUnicornMacroImpact,
  createUnicornCompany,
  ensureUnicornCompanies,
  resolveUnicornTier,
  syncUnicornCount,
} from './unicorns';

export interface IndustrialTickResult {
  state: GameState;
  fdiAttract: number;
  deltaFdi: number;
  unicornSpawned: boolean;
  deltaTech: number;
  /** Phần trăm tăng trưởng GDP (%/năm) đóng góp từ FDI, Kỳ lân và Công nghệ lõi */
  gdpGrowthBonus: number;
  siliconShieldJustActivated: boolean;
}

/**
 * Mô phỏng Chiến lược Công nghiệp (FDI, Startup -> Kỳ lân, Công nghệ lõi & Lá chắn Silicon).
 * Chuẩn hóa thang đo: ruleOfLaw (0–100 -> 0–1), redTape (0–100 -> 0–1), inflation (%/năm -> thập phân).
 */
export function tickIndustrial(
  state: GameState,
  dutchDiseaseTechPenalty = 0,
): IndustrialTickResult {
  const next = ensurePhase6State(state);
  const ind = next.industrial!;
  const levers = next.macroLevers!;
  const demo = next.demographics!;

  const rol = next.core.ruleOfLaw / 100;
  const redTape = next.bureaucracy.redTape / 100;
  const pi = next.macro.inflation / 100;
  const tCorp = next.economy.taxes.corporate;
  const interestRate = levers.interestRate;
  const aiRegulation = ind.aiRegulation ?? 'balanced';
  const laborPolicy = ind.aiLaborPolicy ?? 'none';
  const gdpQ = Math.max(25, next.macro.gdp / BALANCE.QUARTERS_PER_YEAR);

  // G_rd từ programSpending.rd (% GDP/năm -> quy đổi theo quý), G_infra = 65% ngân sách Bộ Tài chính
  const gRd = gdpQ * clamp(levers.programSpending.rd, 0, 0.15);
  const financeSpend = next.economy.lastReport?.spending.finance ?? 15;
  const gInfra = financeSpend * 0.65;

  // 1. Dòng vốn FDI (chịu ảnh hưởng Trật tự Thế giới đối với hiệu quả Pháp quyền)
  const worldMods = getWorldOrderModifiers(next);
  const fdiAttract = round2(
    clamp(
         0.4 * (rol - 0.5) * worldMods.fdiRuleOfLawMult - 0.12 * ((next.bureaucracy.stateCapture ?? 20) / 100) +
        0.3 * (0.25 - tCorp) +
         0.2 * (gInfra / gdpQ) +
         (aiRegulation === 'laissezFaire' ? 0.12 : aiRegulation === 'strictEu' ? -0.1 : 0) +
         (laborPolicy === 'robotTax' ? -0.08 : laborPolicy === 'reskilling' ? 0.03 : 0) -
        0.25 * redTape -
        0.15 * ind.techTransfer,
      -1,
      1,
    ),
  );

  const deltaFdi = round2(
    ind.fdiStock * (0.15 * fdiAttract * getDoctrineModifiers(next).fdiMultiplier * getPartnershipFdiMultiplier(next) - 0.1 * Math.max(0, pi - 0.08)),
  );
  ind.fdiStock = round1(Math.max(0, ind.fdiStock + deltaFdi));

  // 2. Tiến hóa Startup -> Kỳ lân -> Siêu Kỳ lân
  const startupScore =
    10.0 * (gRd / gdpQ) +
    0.2 * (1 - redTape) -
    0.3 * (interestRate - 0.05) -
    0.25 * ind.antitrust;
  const probUnicorn = clamp(startupScore, 0, 0.8);

  const roll = nextFloat(next.rngState);
  next.rngState = roll.nextState;
  const unicornSpawned = roll.value < probUnicorn;

  let companies = ensureUnicornCompanies(ind);

  // Cập nhật tăng trưởng định giá & hài lòng của từng Kỳ lân hiện có
  const growthBase =
    0.04 +
    1.2 * (gRd / gdpQ) +
    0.08 * (1 - ind.antitrust) +
    (aiRegulation === 'laissezFaire' ? 0.035 : aiRegulation === 'strictEu' ? -0.04 : 0) +
    (laborPolicy === 'robotTax' ? -0.035 : laborPolicy === 'reskilling' ? 0.015 : 0) +
    0.15 * Math.max(0, tCorp - 0.28) -
    0.15 * Math.max(0, interestRate - 0.06);

  const updatedCompanies = [];
  for (const company of companies) {
    const c = { ...company };
    const prevTier = c.tier;
    const rdBoost = (c.rdBoostTurns ?? 0) > 0 ? 0.06 : 0;
    if ((c.rdBoostTurns ?? 0) > 0) {
      c.rdBoostTurns = Math.max(0, (c.rdBoostTurns ?? 0) - 1);
    }
    const splitPenalty = c.antitrustSplit ? 0.6 : 1.0;
    const valDelta = c.valuation * clamp((growthBase + rdBoost) * splitPenalty, -0.15, 0.25);
    c.valuation = round2(Math.max(0.4, c.valuation + valDelta));
    c.tier = resolveUnicornTier(c.valuation);

    // Thuế DN quá cao hoặc siết chống độc quyền quá mạnh làm Kỳ lân bất mãn
    let satDelta = 0.5;
    if (tCorp > 0.35) satDelta -= (tCorp - 0.35) * 40;
    if (ind.antitrust > 0.7) satDelta -= (ind.antitrust - 0.7) * 20;
    if ((c.rdBoostTurns ?? 0) > 0) satDelta += 2;
    c.satisfaction = round1(clamp(c.satisfaction + satDelta, 0, 100));

    if (prevTier !== 'decacorn' && c.tier === 'decacorn') {
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'economy' as const,
          text: `${c.name} vượt mốc định giá 10 tỷ USD, chính thức trở thành Siêu Kỳ lân (Decacorn)!`,
        },
        ...next.log,
      ].slice(0, 50);
    }

    if (aiRegulation === 'strictEu') satDelta -= 1.2;
    if (aiRegulation === 'laissezFaire') satDelta += 0.35;
    if (c.satisfaction < 15 && companies.length > 1) {
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'economy' as const,
          text: `Cảnh báo: ${c.name} bất mãn sâu sắc với chính sách thuế/siết độc quyền và đã dời trụ sở ra nước ngoài!`,
        },
        ...next.log,
      ].slice(0, 50);
      continue;
    }

    updatedCompanies.push(c);
  }
  companies = updatedCompanies;

  if (unicornSpawned) {
    const newCo = createUnicornCompany(
      companies.length + next.calendar.turn,
      round2(1.1 + (gRd / gdpQ) * 15),
      `_t${next.calendar.turn}`,
    );
    companies.push(newCo);
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'economy' as const,
        text: `Hệ sinh thái khởi nghiệp bứt phá: Công ty Kỳ lân mới "${newCo.name}" vừa hình thành!`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  ind.unicornCompanies = companies;
  ind.unicorns = syncUnicornCount(companies);

  const unicornImpact = computeUnicornMacroImpact(companies);

  // Tác dụng phụ khi Kỳ lân / Siêu Kỳ lân không bị kiểm soát chống độc quyền
  if (ind.unicorns > 0 && ind.antitrust < 0.3) {
    next.macro.gini = round1(
      clamp((next.macro.gini ?? 35) + 0.3 * ind.unicorns + 0.25 * unicornImpact.decacornCount, 20, 80),
    );
    next.macro.corruption = round1(
      clamp(next.macro.corruption + 0.5 * ind.unicorns, 0, 100),
    );
  }
  // AI adoption gains are delayed (Solow paradox): only mature technology after
  // several years delivers TFP, while early capex favors owners and task exposure.
  const aiMaturity = ind.coreTech >= 60 && next.calendar.turn >= 12;
  const aiAdoption = ind.coreTech / 100;
  if (aiAdoption > 0.35) {
    const displacement = (aiAdoption - 0.35) * 0.018;
    if (typeof next.macro.unemployment === 'number') {
      const protection = laborPolicy === 'reskilling' ? 0.65 : laborPolicy === 'ubi' ? 0.8 : laborPolicy === 'robotTax' ? 0.55 : 1;
      next.macro.unemployment = round2(clamp(next.macro.unemployment + displacement * protection, 0.015, 0.45));
    }
    next.macro.gini = round1(clamp((next.macro.gini ?? 35) + (laborPolicy === 'ubi' ? -0.45 : laborPolicy === 'reskilling' ? -0.2 : 0.5) * aiAdoption, 20, 80));
  }
  if (aiMaturity) next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + 0.25 * aiAdoption, 0, 100));
  if (aiRegulation === 'strictEu') next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 0.15, 0, 100));
  if (next.economy.digitalCurrency === 'surveillanceCbdc') {
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 0.15, 0, 100));
  }

  // Siêu Kỳ lân tăng quyền lực phe Tài phiệt & Doanh nghiệp; Kỳ lân giảm thất nghiệp & tăng Quyền lực mềm
  if (unicornImpact.oligarchPowerDelta > 0) {
    next.factions.oligarchs.power = round1(
      clamp(next.factions.oligarchs.power + unicornImpact.oligarchPowerDelta, 5, 100),
    );
  }
  if (unicornImpact.unemploymentReduction > 0 && typeof next.macro.unemployment === 'number') {
    next.macro.unemployment = round2(
      clamp(next.macro.unemployment - unicornImpact.unemploymentReduction, 0.015, 0.45),
    );
  }
  if (unicornImpact.diplomacyDelta > 0) {
    next.core.diplomacy = round1(clamp(next.core.diplomacy + unicornImpact.diplomacyDelta, 0, 100));
  }

  // 3. Tích lũy Công nghệ lõi (Core_Tech) & Lá chắn Silicon
  const edu01 = clamp(demo.eduQuality / 100, 0.1, 1);
  const deltaTech = round2(
    25.0 * (gRd / gdpQ) +
      0.02 * ind.fdiStock * (0.2 + 0.8 * ind.techTransfer) +
      Math.max(0.4 * ind.unicorns, unicornImpact.coreTechBonus) +
      0.8 * edu01 +
      (aiMaturity ? 0.35 * aiAdoption : 0) -
      (aiRegulation === 'strictEu' ? 0.18 : 0) -
      (laborPolicy === 'robotTax' ? 0.25 : 0) +
      (laborPolicy === 'reskilling' ? 0.1 : 0) -
      0.5 +
      dutchDiseaseTechPenalty,
  );
  const wasActive = ind.siliconShieldActive;
  ind.coreTech = round1(clamp(ind.coreTech + deltaTech, 0, 100));
  ind.siliconShieldActive = ind.coreTech >= 75;
  const siliconShieldJustActivated = !wasActive && ind.siliconShieldActive;

  if (siliconShieldJustActivated) {
    // Răn đe chiến lược: cộng +25 vị thế quốc tế một lần khi kích hoạt Lá chắn Silicon
    next.core.diplomacy = round1(clamp(next.core.diplomacy + 25, 0, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'economy' as const,
        text: 'Công nghệ lõi đạt ≥ 75! Kích hoạt "Lá chắn Silicon": giảm 60% thiệt hại cấm vận và +25 Vị thế Quốc tế.',
      },
      ...next.log,
    ].slice(0, 50);
  }

  // 4. Đóng góp tăng trưởng GDP (quy đổi sang %/năm cho gdp.ts)
  const rawGrowthQ =
    0.025 * (ind.fdiStock / Math.max(100, next.macro.gdp)) +
    0.002 * ind.unicorns +
    0.0003 * ind.coreTech * worldMods.coreTechValueMult;
  const gdpGrowthBonus = round2(
    clamp(rawGrowthQ * 400 * 0.25 + unicornImpact.gdpGrowthBonus * 0.5, 0, 5.0),
  );

  return {
    state: next,
    fdiAttract,
    deltaFdi,
    unicornSpawned,
    deltaTech,
    gdpGrowthBonus,
    siliconShieldJustActivated,
  };
}
