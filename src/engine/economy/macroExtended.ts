import type { GameState } from '@/types';
import { BALANCE } from '@/data/balance';
import { clamp, round1, round2 } from '@/engine/core/math';
import { refreshCoreStats } from '@/engine/stats/coreStats';
import { ensurePhase6State } from './phase6Defaults';

export interface MacroExtendedResult {
  state: GameState;
  unemployment: number;
  gini: number;
  gdpPpp: number;
  stagflation: boolean;
  inequalityUnrest: boolean;
}

/**
 * Cập nhật các chỉ số vĩ mô mở rộng:
 * - Định luật Okun (Thất nghiệp U)
 * - GDP PPP vs GDP Danh nghĩa (bẫy phá giá tỷ giá E)
 * - Hệ số Gini (>50 gây bất mãn Công đoàn & phân cực)
 * - Phát hiện Đình lạm (Stagflation)
 * - Cầu nối tác động ngược lên Lòng dân & Vị thế Quốc tế
 */
export function tickMacroExtended(
  state: GameState,
  prevGdp: number,
  prevGdpPpp: number,
): MacroExtendedResult {
  const next = ensurePhase6State(state);
  const levers = next.macroLevers!;

  const gQ = next.macro.gdpGrowth / 100 / BALANCE.QUARTERS_PER_YEAR;
  const piQ = next.macro.inflation / 100 / BALANCE.QUARTERS_PER_YEAR;
  const tCorp = next.economy.taxes.corporate;
  const tVat = next.economy.taxes.vat;
  const rol = next.core.ruleOfLaw / 100;
  const corruption01 = next.macro.corruption / 100;
  const E = levers.exchangeRate;

  const gdpQ = Math.max(25, prevGdp / BALANCE.QUARTERS_PER_YEAR);
  const interiorSpend = next.economy.lastReport?.spending.interior ?? 18;
  const welfareShare = Math.max(
    0.1,
    1 - levers.programSpending.eduShare - levers.programSpending.healthShare,
  );
  const gWelfare = interiorSpend * welfareShare;

  // 1. Định luật Okun: Thất nghiệp U (0.02 - 0.40)
  const uPrev = next.macro.unemployment ?? 0.055;
  const uRaw = uPrev - 0.4 * (gQ - 0.008) + 0.05 * (tCorp - 0.25);
  const unemployment = round2(clamp(uRaw, 0.02, 0.4));
  next.macro.unemployment = unemployment;

  // 2. GDP PPP (Sức mua tương đương): bị bào mòn nếu phá giá tiền tệ (E < 1) hoặc lạm phát/VAT cao
  const devaluationDrag = Math.max(0, 1 - E) * 0.35;
  const pppFactor = clamp(
    1 + 0.3 * (gWelfare / gdpQ) - 0.5 * tVat - 0.4 * piQ - devaluationDrag,
    0.85,
    1.12,
  );
  const gdpPpp = round1(Math.max(100, prevGdpPpp * (1 + gQ) * pppFactor));
  next.macro.gdpPpp = gdpPpp;

  // 3. Hệ số bất bình đẳng Gini (20 - 80)
  const giniPrev = next.macro.gini ?? 35;
  const giniRaw =
    giniPrev +
    8.0 * (0.25 - tCorp) +
    10.0 * tVat -
    25.0 * (gWelfare / gdpQ) +
    4.0 * corruption01;
  const gini = round1(clamp(giniRaw, 20, 80));
  next.macro.gini = gini;

  const inequalityUnrest = gini > 50;
  if (inequalityUnrest) {
    next.factions.labor.approval = round1(
      clamp(next.factions.labor.approval - 2.5, 0, 100),
    );
    next.macro.polarization = round1(clamp(next.macro.polarization + 1.5, 0, 100));
    next.hidden.trueUnrest = round1(clamp(next.hidden.trueUnrest + 2.0, 0, 100));
  }

  // 4. Phát hiện Đình lạm (Stagflation): tăng trưởng âm + lạm phát cao + thất nghiệp cao
  const stagflation =
    next.macro.gdpGrowth < 0 && next.macro.inflation >= 8 && unemployment >= 0.1;
  next.macro.stagflation = stagflation;
  if (stagflation) {
    next.macro.stability = round1(clamp(next.macro.stability - 2.0, 0, 100));
  }

  // 5. Cầu nối kinh tế -> Lòng dân & Vị thế Quốc tế
  const gPpp = (gdpPpp - prevGdpPpp) / Math.max(100, prevGdpPpp);
  const piAnnual = next.macro.inflation / 100;
  const deltaPop = clamp(
    15.0 * gPpp -
      20.0 * Math.max(0, piAnnual - 0.04) -
      15.0 * Math.max(0, unemployment - 0.08) -
      0.2 * Math.max(0, gini - 40),
    -4.5,
    3.5,
  );

  next.population.citizens.satisfaction = round1(
    clamp(next.population.citizens.satisfaction + deltaPop, 0, 100),
  );

  const debtRatio = next.macro.publicDebt / Math.max(100, next.macro.gdp);
  const deltaDip = clamp(
    10.0 * gQ - 15.0 * Math.max(0, debtRatio - 1.0) + 5.0 * (rol - 0.5),
    -3.5,
    3.0,
  );
  next.core.diplomacy = round1(clamp(next.core.diplomacy + deltaDip, 0, 100));
  next.core = refreshCoreStats(next.core, next.population, next.territory);

  return {
    state: next,
    unemployment,
    gini,
    gdpPpp,
    stagflation,
    inequalityUnrest,
  };
}

export interface AuditRow {
  id: string;
  category: string;
  surfaceLabel: string;
  surfaceValue: string;
  realLabel: string;
  realValue: string;
  verdict: 'good' | 'warn' | 'bad';
  note: string;
}

export interface AuditScorecardResult {
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  rows: AuditRow[];
}

/**
 * Báo cáo Kiểm toán Cuối nhiệm kỳ: đối chiếu chỉ số bề nổi và chỉ số thực chất.
 */
export function computeAuditScorecard(state: GameState): AuditScorecardResult {
  const s = ensurePhase6State(state);
  const ind = s.industrial!;
  const demo = s.demographics!;
  const rc = s.resourcesClimate!;

  const gdp = s.macro.gdp;
  const gdpPpp = s.macro.gdpPpp ?? gdp * 1.15;
  const gini = s.macro.gini ?? 35;
  const unemployment = s.macro.unemployment ?? 0.055;
  const debtRatio = (s.macro.publicDebt / Math.max(1, gdp)) * 100;
  const popTotal = Math.max(0.5, demo.young + demo.working + demo.elderly);
  const pppPerCapita = gdpPpp / popTotal;

  const rows: AuditRow[] = [
    {
      id: 'prosperity',
      category: 'Sự thịnh vượng',
      surfaceLabel: 'GDP Danh nghĩa',
      surfaceValue: `${Math.round(gdp)} tỷ`,
      realLabel: 'GDP PPP / người',
      realValue: `${pppPerCapita.toFixed(1)}k/người`,
      verdict: pppPerCapita >= 28 ? 'good' : pppPerCapita >= 20 ? 'warn' : 'bad',
      note:
        gdpPpp >= gdp
          ? 'Sức mua thực tế của người dân được bảo toàn.'
          : 'Phá giá tiền tệ hoặc lạm phát đang bào mòn sức mua thực.',
    },
    {
      id: 'inequality',
      category: 'Công bằng & Việc làm',
      surfaceLabel: 'Tăng trưởng GDP',
      surfaceValue: `${s.macro.gdpGrowth.toFixed(1)}%/năm`,
      realLabel: 'Gini & Thất nghiệp',
      realValue: `Gini ${gini.toFixed(0)} · U ${(unemployment * 100).toFixed(1)}%`,
      verdict: gini <= 42 && unemployment <= 0.07 ? 'good' : gini > 50 || unemployment > 0.1 ? 'bad' : 'warn',
      note:
        gini > 50
          ? 'Bất bình đẳng vượt ngưỡng 50 gây rủi ro đình công và phân cực.'
          : 'Thành quả tăng trưởng được phân bổ tương đối hài hòa.',
    },
    {
      id: 'fiscal',
      category: 'Sức khỏe tài chính',
      surfaceLabel: 'Tiền mặt Kho bạc',
      surfaceValue: `${Math.round(s.resources.treasury)} tỷ`,
      realLabel: 'Nợ công/GDP & Lạm phát',
      realValue: `${debtRatio.toFixed(0)}% · CPI ${s.macro.inflation.toFixed(1)}%`,
      verdict:
        debtRatio < 65 && s.macro.inflation < 6
          ? 'good'
          : debtRatio > 95 || s.macro.inflation > 12
            ? 'bad'
            : 'warn',
      note:
        s.macro.stagflation
          ? 'Cảnh báo Đình lạm: tăng trưởng âm đi kèm lạm phát và thất nghiệp cao.'
          : debtRatio < 65
            ? 'Kỷ luật tài khóa vững vàng, xếp hạng tín nhiệm an toàn.'
            : 'Áp lực nợ công hoặc lạm phát cần kiểm soát chặt.',
    },
    {
      id: 'structure',
      category: 'Cơ cấu nền kinh tế',
      surfaceLabel: 'Vốn FDI',
      surfaceValue: `${Math.round(ind.fdiStock)} tỷ`,
      realLabel: 'Công nghệ lõi & Kỳ lân',
      realValue: `${ind.coreTech.toFixed(0)}/100 · ${ind.unicorns} Kỳ lân`,
      verdict: ind.coreTech >= 75 ? 'good' : ind.coreTech >= 45 ? 'warn' : 'bad',
      note: ind.siliconShieldActive
        ? 'Đã kích hoạt Lá chắn Silicon, tự chủ công nghệ cao.'
        : 'Cần tiếp tục đầu tư R&D và nhân lực để thoát bẫy gia công.',
    },
    {
      id: 'sustainability',
      category: 'Dân số & Khí hậu',
      surfaceLabel: 'Trữ lượng tài nguyên',
      surfaceValue: `${rc.resStock.toFixed(0)}%`,
      realLabel: 'Xanh hóa & Rủi ro khí hậu',
      realValue: `Xanh ${rc.greenRatio.toFixed(0)}% · Rủi ro ${rc.climateRisk.toFixed(0)}%`,
      verdict:
        rc.greenRatio >= 40 && rc.climateRisk <= 35
          ? 'good'
          : rc.climateRisk > 55 || rc.greenRatio < 25
            ? 'bad'
            : 'warn',
      note:
        rc.climateRisk > 40
          ? 'Rủi ro thiên tai cao; cần đẩy nhanh chuyển dịch năng lượng sạch.'
          : 'Nền tảng sinh thái và an ninh năng lượng ổn định.',
    },
  ];

  const points = rows.reduce(
    (sum, r) => sum + (r.verdict === 'good' ? 20 : r.verdict === 'warn' ? 12 : 4),
    0,
  );
  const score = Math.round(clamp(points, 0, 100));
  const grade: AuditScorecardResult['grade'] =
    score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 58 ? 'B' : score >= 40 ? 'C' : 'D';

  return { score, grade, rows };
}
