import type { GameState, Outcome } from '@/types';

export function checkOutcome(state: GameState): Outcome | null {
  if (state.outcome) return state.outcome;

  // 1. Thua — Cách mạng lật đổ
  if (state.macro.stability <= 0 || state.hidden.undergroundPressure >= 100) {
    return {
      kind: 'gameOver',
      reason: 'revolution',
      turn: state.calendar.turn,
      summary:
        state.hidden.undergroundPressure >= 100
          ? 'Áp suất bất mãn ngầm vượt ngưỡng bùng nổ, châm ngòi cách mạng lật đổ chính phủ.'
          : 'Ổn định quốc gia chạm đáy 0%, trật tự xã hội sụp đổ hoàn toàn.',
    };
  }

  // 2. Thua — Vỡ nợ quốc gia
  if (
    state.economy.deficitStreak >= 2 &&
    state.macro.creditRating === 'D' &&
    state.resources.treasury <= 0
  ) {
    return {
      kind: 'gameOver',
      reason: 'default',
      turn: state.calendar.turn,
      summary:
        'Ngân sách cạn kiệt liên tiếp, xếp hạng tín nhiệm tụt xuống hạng D và không còn nguồn vay quốc tế.',
    };
  }

  // 3. Thắng — Hoàn thành nhiệm kỳ 32 lượt
  if (!state.calendar.endlessMode && state.calendar.turn >= state.calendar.maxTurns) {
    const isGreatReformer =
      state.macro.gdpIndex > 80 && state.macro.stability > 80 && state.core.ruleOfLaw > 80;
    return {
      kind: 'victory',
      reason: isGreatReformer ? 'greatReformer' : state.setup.victoryGoal,
      turn: state.calendar.turn,
      summary: isGreatReformer
        ? 'Hoàn thành xuất sắc 32 Quý điều hành với kinh tế thịnh vượng, ổn định vững chắc và Nhà nước pháp quyền mẫu mực.'
        : 'Hoàn thành trọn vẹn 8 năm (32 Quý) cầm quyền và giữ vững vận mệnh quốc gia.',
    };
  }

  return null;
}
