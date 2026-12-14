import type { DemographicStage, GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { classifyDemographicStage, ensurePhase6State } from './phase6Defaults';
import { computeUnicornMacroImpact, ensureUnicornCompanies } from './unicorns';

export interface DemographicsTickResult {
  state: GameState;
  depRatio: number;
  netMigration: number;
  stage: DemographicStage;
  gdpGrowthDelta: number;
  populationDelta: number;
  gWelfare: number;
  gWelfareMin: number;
}

/**
 * Mô phỏng Nhân khẩu học & Tháp Dân số 3 nhóm tuổi theo Quý.
 * Tách bạch G_edu và G_health bên trong ngân sách Bộ Nội vụ & An sinh để tránh tính trùng chi tiêu.
 */
export function tickDemographics(state: GameState): DemographicsTickResult {
  const next = ensurePhase6State(state);
  const demo = next.demographics!;
  const levers = next.macroLevers!;
  const ind = next.industrial!;

  const gdpQ = Math.max(25, next.macro.gdp / BALANCE.QUARTERS_PER_YEAR);
  const interiorSpend = next.economy.lastReport?.spending.interior ?? 18;
  const eduShare = clamp(levers.programSpending.eduShare, 0.1, 0.45);
  const healthShare = clamp(levers.programSpending.healthShare, 0.1, 0.45);
  const welfareShare = Math.max(0.1, 1 - eduShare - healthShare);

  const gEdu = interiorSpend * eduShare;
  const gHealth = interiorSpend * healthShare;
  const gWelfare = interiorSpend * welfareShare;
  const natalBonus = gdpQ * clamp(levers.programSpending.natalBonus, 0, 0.1);

  const popTotal = Math.max(0.5, demo.young + demo.working + demo.elderly);
  const gdpPpp = next.macro.gdpPpp ?? next.macro.gdp * 1.15;
  const gdpPerCapita = gdpPpp / popTotal;

  // 1. Tỷ suất sinh TFR
  demo.tfr = round2(
    clamp(2.8 - 0.04 * gdpPerCapita + 15.0 * (natalBonus / gdpQ), 0.8, 5.0),
  );

  // 2. Lưu chuyển 3 nhóm tuổi mỗi Quý (0.25 năm)
  const retireSpan = Math.max(10, demo.retireAge - 18);
  const births = demo.working * (demo.tfr / 2.0) * (0.25 / 30.0);
  const toWork = demo.young * (0.25 / 18.0);
  const toOld = demo.working * (0.25 / retireSpan);
  const deathRate = Math.max(0.01, 0.04 - 0.5 * (gHealth / gdpQ));
  const deaths = demo.elderly * deathRate;

  // 3. Di cư quốc tế & Chảy máu chất xám (Kỳ lân & Lá chắn Silicon giữ chân nhân tài)
  const rol = next.core.ruleOfLaw / 100;
  const pi = next.macro.inflation / 100;
  const unicornImpact = computeUnicornMacroImpact(ensureUnicornCompanies(ind));
  const brainDrainMult = (ind.siliconShieldActive ? 0.5 : 1.0) * unicornImpact.brainDrainMult;

  const netMigration = round2(
    demo.working *
      (0.005 * demo.immigrationPolicy * (rol - 0.3) -
        0.004 * Math.max(0, pi - 0.06) * brainDrainMult),
  );

  demo.young = round2(Math.max(0.2, demo.young + births - toWork));
  demo.working = round2(Math.max(0.5, demo.working + toWork - toOld + netMigration));
  demo.elderly = round2(Math.max(0.2, demo.elderly + toOld - deaths));

  // Đồng bộ netMigration (triệu người) sang state.population (đơn vị nghìn người)
  const netMigrationThousands = netMigration * 1000;
  if (netMigrationThousands > 0) {
    next.population.foreigners.size = round1(
      clamp(next.population.foreigners.size + netMigrationThousands, 10, 50000),
    );
  } else if (netMigrationThousands < 0) {
    next.population.citizens.size = round1(
      clamp(next.population.citizens.size + netMigrationThousands, 100, 200000),
    );
  }

  // 4. Chất lượng nhân lực (0–100) & Tỷ lệ phụ thuộc
  const edu01Prev = clamp(demo.eduQuality / 100, 0.1, 1);
  const edu01Next = clamp(0.95 * edu01Prev + 1.5 * (gEdu / gdpQ), 0.1, 1);
  demo.eduQuality = round1(edu01Next * 100);

  const nextTotal = Math.max(0.5, demo.young + demo.working + demo.elderly);
  const depRatio = round2((demo.young + demo.elderly) / Math.max(0.5, demo.working));
  const elderlyShare = demo.elderly / nextTotal;
  const youngShare = demo.young / nextTotal;

  demo.stage = classifyDemographicStage(demo, ind.coreTech);

  // 5. Tác động ngược lại tăng trưởng GDP (%/năm) và Lòng dân
  let gdpGrowthDelta = 0;
  if (depRatio < 0.55) {
    gdpGrowthDelta += 1.5;
  }
  if (elderlyShare > 0.2 || demo.stage === 'superAged') {
    gdpGrowthDelta -= 2.0;
  }

  // Bùng nổ dân số trẻ khi thiếu việc làm gây áp lực bất ổn
  if (youngShare > 0.35 && (next.macro.unemployment ?? 0.055) > 0.1) {
    next.hidden.trueUnrest = round1(clamp(next.hidden.trueUnrest + 1.5, 0, 100));
  }

  // Phúc lợi tối thiểu & phản ứng chính trị
  const gWelfareMin = round2(demo.elderly * 0.15 + demo.young * 0.05);
  let populationDelta = 0;
  if (demo.retireAge > 60) {
    populationDelta -= 0.6 * (demo.retireAge - 60);
    next.factions.labor.approval = round1(
      clamp(next.factions.labor.approval - 0.5 * (demo.retireAge - 60), 0, 100),
    );
  }
  if (demo.immigrationPolicy > 0.5) {
    populationDelta -= 1.2 * demo.immigrationPolicy;
    next.population.citizens.satisfaction = round1(
      clamp(next.population.citizens.satisfaction - 0.8 * demo.immigrationPolicy, 0, 100),
    );
  }
  if (gWelfare < gWelfareMin && gWelfareMin > 0) {
    const gapRatio = (gWelfareMin - gWelfare) / gWelfareMin;
    populationDelta -= 5.0 * gapRatio;
  }

  if (populationDelta !== 0) {
    next.population.citizens.satisfaction = round1(
      clamp(next.population.citizens.satisfaction + populationDelta, 0, 100),
    );
    next.core = refreshCoreStats(next.core, next.population, next.territory);
  }

  return {
    state: next,
    depRatio,
    netMigration,
    stage: demo.stage,
    gdpGrowthDelta: round2(gdpGrowthDelta),
    populationDelta: round2(populationDelta),
    gWelfare: round2(gWelfare),
    gWelfareMin,
  };
}
