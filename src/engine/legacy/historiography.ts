import type { ExitType, FutureOutcome } from '@/types';
import { round1 } from '@/engine/core/math';

/**
 * Hệ số bóp méo lịch sử (Historian_Bias):
 * - TERM_END + GOLDEN_AGE: +1.25
 * - TERM_END + STAGNATION: +1.00
 * - TERM_END + COLLAPSE  : -0.80
 * - LOST_ELECTION        : -0.30
 * - COUP_OR_REVOLT       : -1.50
 */
export function computeHistorianBias(
  exitType: ExitType,
  futureOutcome: FutureOutcome,
): number {
  if (exitType === 'COUP_OR_REVOLT') return -1.5;
  if (exitType === 'LOST_ELECTION') return -0.3;
  if (futureOutcome === 'GOLDEN_AGE') return 1.25;
  if (futureOutcome === 'COLLAPSE') return -0.8;
  return 1.0;
}

export function computeFinalLegacyScore(
  gdpPppPerCapita: number,
  foundationScore: number,
  yearsInPower: number,
  historianBias: number,
): number {
  const rawLegacy = gdpPppPerCapita * 0.5 + foundationScore + yearsInPower * 2.0;
  if (historianBias >= 0) {
    return round1(rawLegacy * historianBias);
  }
  return round1(rawLegacy + historianBias * 30.0);
}

export function buildHistoriographyNote(
  exitType: ExitType,
  futureOutcome: FutureOutcome,
  nationName: string,
): string {
  if (exitType === 'COUP_OR_REVOLT') {
    return `Chính quyền mới tại ${nationName} nắm toàn quyền biên soạn quốc sử, bôi đen các thành tựu nhiệm kỳ và nhấn mạnh những rạn nứt thể chế lúc cuối đời.`;
  }
  if (exitType === 'LOST_ELECTION') {
    return `Phe đối lập thắng cử và giữ quyền diễn giải lịch sử ${nationName} với góc nhìn khắt khe, coi tăng trưởng đạt được là cái giá của bất bình đẳng và nợ công.`;
  }
  if (futureOutcome === 'GOLDEN_AGE') {
    return `Người kế nhiệm ôn hòa và giới sử học độc lập đồng thuận tôn vinh nhiệm kỳ tại ${nationName} như nền móng của kỷ nguyên hóa rồng 30 năm sau.`;
  }
  if (futureOutcome === 'COLLAPSE') {
    return `Dù rời ghế trong hòa bình, cuộc khủng hoảng 30 năm sau khiến giới sử học xét lại toàn bộ nhiệm kỳ tại ${nationName}, vạch trần các quả bom nợ và tham nhũng bị che giấu.`;
  }
  return `Các sử gia đương đại đánh giá nhiệm kỳ tại ${nationName} bằng thái độ chừng mực: giữ được ổn định khung thể chế nhưng chưa tạo ra bước nhảy vọt đột phá.`;
}
