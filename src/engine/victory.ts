import type { GameState, Outcome } from '@/types';
import { getCoalitionSeats } from '@/engine/legislature/coalition';
import { computeDerivedModifiers } from '@/engine/modifiers';

export function checkOutcome(
  state: GameState,
  flags?: { coalitionCollapsed?: boolean; playerLostElection?: boolean },
): Outcome | null {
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

  // 3. Thua — Tan liên minh / Bất tín nhiệm / Thất cử
  if (flags?.coalitionCollapsed) {
    return {
      kind: 'gameOver',
      reason: 'coalitionCollapse',
      turn: state.calendar.turn,
      summary:
        'Đảng đối tác rút khỏi liên minh khiến Chính phủ mất thế đa số tại Quốc hội và sụp đổ.',
    };
  }

  if (flags?.playerLostElection) {
    return {
      kind: 'gameOver',
      reason: 'electionLost',
      turn: state.calendar.turn,
      summary:
        'Khối cầm quyền thất bại trong kỳ tổng tuyển cử và phải chuyển giao quyền lực.',
    };
  }

  // 4. Thua — Luận tội (Tổng thống có bê bối lớn + Quốc hội đối lập + Tòa độc lập)
  const derived = computeDerivedModifiers(state.setup);
  const coalitionSeats = getCoalitionSeats(state);
  if (
    derived.capabilities.has('impeachment') &&
    state.hidden.scandalHeat >= 75 &&
    coalitionSeats < state.legislature.parliament.majorityThreshold &&
    state.judiciary.courtIndependence >= 60
  ) {
    return {
      kind: 'gameOver',
      reason: 'impeachment',
      turn: state.calendar.turn,
      summary:
        'Quốc hội đối lập phối hợp với Tòa án Hiến pháp thông qua nghị quyết Luận tội và phế truất Nguyên thủ.',
    };
  }

  // 5. Thua — Bất tín nhiệm tại Đại nghị khi tín nhiệm rơi xuống đáy
  if (
    derived.capabilities.has('noConfidenceVote') &&
    state.macro.approval < 15 &&
    coalitionSeats < state.legislature.parliament.majorityThreshold
  ) {
    return {
      kind: 'gameOver',
      reason: 'noConfidence',
      turn: state.calendar.turn,
      summary:
        'Quốc hội thông qua bỏ phiếu Bất tín nhiệm trước làn sóng phản đối Chính phủ.',
    };
  }

  // 6. Thắng — Hoàn thành nhiệm kỳ 32 lượt
  if (!state.calendar.endlessMode && state.calendar.turn >= state.calendar.maxTurns) {
    const isGreatReformer =
      state.macro.gdpIndex > 80 && state.macro.stability > 80 && state.core.ruleOfLaw > 80;
    const isHegemon =
      state.setup.victoryGoal === 'hegemon' &&
      state.legislature.termLimitRemoved &&
      state.core.territory >= 75 &&
      state.macro.stability >= 60;

    return {
      kind: 'victory',
      reason: isGreatReformer
        ? 'greatReformer'
        : isHegemon
          ? 'hegemon'
          : state.setup.victoryGoal,
      turn: state.calendar.turn,
      summary: isGreatReformer
        ? 'Hoàn thành xuất sắc 32 Quý điều hành với kinh tế thịnh vượng, ổn định vững chắc và Nhà nước pháp quyền mẫu mực.'
        : isHegemon
          ? 'Thâu tóm quyền lực tối cao, xóa bỏ giới hạn nhiệm kỳ và giữ vững trật tự quốc gia qua 32 Quý.'
          : 'Hoàn thành trọn vẹn 8 năm (32 Quý) cầm quyền và giữ vững vận mệnh quốc gia.',
    };
  }

  return null;
}
