import type { GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { ensurePhase6State } from './phase6Defaults';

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
  const gdpQ = Math.max(25, next.macro.gdp / BALANCE.QUARTERS_PER_YEAR);

  // G_rd từ programSpending.rd (% GDP/năm -> quy đổi theo quý), G_infra = 65% ngân sách Bộ Tài chính
  const gRd = gdpQ * clamp(levers.programSpending.rd, 0, 0.15);
  const financeSpend = next.economy.lastReport?.spending.finance ?? 15;
  const gInfra = financeSpend * 0.65;

  // 1. Dòng vốn FDI
  const fdiAttract = round2(
    clamp(
      0.4 * (rol - 0.5) +
        0.3 * (0.25 - tCorp) +
        0.2 * (gInfra / gdpQ) -
        0.25 * redTape -
        0.15 * ind.techTransfer,
      -1,
      1,
    ),
  );

  const deltaFdi = round2(
    ind.fdiStock * (0.15 * fdiAttract - 0.1 * Math.max(0, pi - 0.08)),
  );
  ind.fdiStock = round1(Math.max(0, ind.fdiStock + deltaFdi));

  // 2. Tiến hóa Startup -> Kỳ lân
  const startupScore =
    10.0 * (gRd / gdpQ) +
    0.2 * (1 - redTape) -
    0.3 * (interestRate - 0.05) -
    0.25 * ind.antitrust;
  const probUnicorn = clamp(startupScore, 0, 0.8);

  const roll = nextFloat(next.rngState);
  next.rngState = roll.nextState;
  const unicornSpawned = roll.value < probUnicorn;
  if (unicornSpawned) {
    ind.unicorns += 1;
  }

  // Tác dụng phụ khi Kỳ lân không bị kiểm soát chống độc quyền
  if (ind.unicorns > 0 && ind.antitrust < 0.3) {
    next.macro.gini = round1(clamp((next.macro.gini ?? 35) + 0.3 * ind.unicorns, 20, 80));
    next.macro.corruption = round1(
      clamp(next.macro.corruption + 0.5 * ind.unicorns, 0, 100),
    );
  }

  // 3. Tích lũy Công nghệ lõi (Core_Tech) & Lá chắn Silicon
  const edu01 = clamp(demo.eduQuality / 100, 0.1, 1);
  const deltaTech = round2(
    25.0 * (gRd / gdpQ) +
      0.02 * ind.fdiStock * (0.2 + 0.8 * ind.techTransfer) +
      0.4 * ind.unicorns +
      0.8 * edu01 -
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
    0.0003 * ind.coreTech;
  const gdpGrowthBonus = round2(clamp(rawGrowthQ * 400 * 0.25, 0, 4.5));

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
