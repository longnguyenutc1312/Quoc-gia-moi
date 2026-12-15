import type { GameState, Outcome } from '@/types';
import { getCoalitionSeats } from '@/engine/legislature/coalition';
import { computeDerivedModifiers } from '@/engine/modifiers';

export function checkOutcome(
  state: GameState,
  flags?: {
    coalitionCollapsed?: boolean;
    playerLostElection?: boolean;
    coupTriggered?: 'coup' | 'partyPurge' | null;
    deepStateCoup?: boolean;
    reannexed?: boolean;
    cabinetNoConfidence?: boolean;
  },
): Outcome | null {
  if (state.outcome) return state.outcome;

  // 0. Thua — Quốc gia cũ tái chiếm (Newborn State)
  if (flags?.reannexed) {
    return {
      kind: 'gameOver',
      reason: 'reannexation',
      turn: state.calendar.turn,
      summary:
        'Kiểm soát thực tế sụp đổ và thiếu bảo trợ chiến lược khiến Cộng hòa Liên hiệp Austrava phát động chiến dịch tái chiếm lãnh thổ.',
    };
  }

  // 0. Thua — Đảo chính quân sự / Thanh trừng nội bộ / Đảo chính cung đình
  if (flags?.coupTriggered === 'coup') {
    return {
      kind: 'gameOver',
      reason: 'coup',
      turn: state.calendar.turn,
      summary:
        'Các tướng lĩnh quân đội phát động đảo chính quân sự lật đổ chính phủ do bất mãn kéo dài.',
    };
  }
  if (flags?.coupTriggered === 'partyPurge') {
    return {
      kind: 'gameOver',
      reason: 'partyPurge',
      turn: state.calendar.turn,
      summary:
        'Phe quân đội và bảo thủ trong đảng cầm quyền tiến hành thanh trừng nội bộ, phế truất lãnh đạo.',
    };
  }
  if (flags?.deepStateCoup) {
    return {
      kind: 'gameOver',
      reason: 'palaceCoup',
      turn: state.calendar.turn,
      summary:
        'Giám đốc Tình báo cùng mạng lưới Nhà nước ngầm đạo diễn cuộc đảo chính êm ái buộc bạn phải từ chức.',
    };
  }

  // 0b. Thua — Tan rã lãnh thổ do ly khai hàng loạt
  const lostRegions = Object.values(state.regions).filter((r) => r.control <= 0).length;
  if (lostRegions >= 2 || state.territory.land <= 10) {
    return {
      kind: 'gameOver',
      reason: 'secessionCollapse',
      turn: state.calendar.turn,
      summary:
        'Nhiều vùng lãnh thổ ly khai mất kiểm soát hoàn toàn, quốc gia đứng trước nguy cơ tan rã.',
    };
  }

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

  if (flags?.cabinetNoConfidence) {
    return {
      kind: 'gameOver',
      reason: 'noConfidence',
      turn: state.calendar.turn,
      summary:
        'Bộ trưởng chủ chốt trong Nội các tách phe kích động bỏ phiếu bất tín nhiệm khiến Chính phủ sụp đổ.',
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

  // 5b. Thắng — Quốc gia mới nổi gia nhập Hội đồng Liên quốc gia (Survival)
  if (
    !state.calendar.endlessMode &&
    state.newborn !== null &&
    state.diplomacy.organizations.un?.status === 'member'
  ) {
    return {
      kind: 'victory',
      reason: 'survival',
      turn: state.calendar.turn,
      summary:
        'Vượt qua cô lập quốc tế và quyền phủ quyết, quốc gia mới chính thức trở thành thành viên Hội đồng Liên quốc gia với tư cách De jure.',
    };
  }

  // 5c. Thắng / Thua — 4 Kịch bản Bất đối xứng (Phase 8)
  if (!state.calendar.endlessMode && state.asymmetricScenario) {
    const turn = state.calendar.turn;
    const sc = state.asymmetricScenario;
    if (sc === 'debtCrisis') {
      const debtRatio = state.macro.publicDebt / Math.max(1, state.macro.gdp);
      if (turn >= 12 && (debtRatio < 1.2 || state.macro.inflation < 20)) {
        return {
          kind: 'victory',
          reason: 'survival',
          turn,
          summary:
            'Cứu quốc gia khỏi vực thẳm vỡ nợ công 165% GDP và lạm phát 45% trong 12 Quý đầy kịch tính!',
        };
      }
    } else if (sc === 'rentierState') {
      const coreTech = state.industrial?.coreTech ?? 0;
      const resStock = state.resourcesClimate?.resStock ?? 0;
      if (coreTech > 65) {
        return {
          kind: 'victory',
          reason: 'greatReformer',
          turn,
          summary:
            'Thoát khỏi Lời nguyền Vàng đen thành công: Công nghệ lõi vượt 65 trước khi cạn kiệt tài nguyên!',
        };
      }
      if (resStock <= 0 && turn <= 24) {
        return {
          kind: 'gameOver',
          reason: 'default',
          turn,
          summary:
            'Trữ lượng tài nguyên cạn kiệt về 0 trong khi nền kinh tế chưa chuyển đổi được sang công nghệ lõi.',
        };
      }
    } else if (sc === 'bufferState') {
      if (turn >= 20 && state.macro.gdpGrowth > 0 && !state.security.war) {
        return {
          kind: 'victory',
          reason: 'survival',
          turn,
          summary:
            'Đứng vững 20 Quý giữa hai làn đạn siêu cường mà không bị xâm lược và giữ tăng trưởng GDP dương!',
        };
      }
    } else if (sc === 'sinkingArchipelago') {
      const coreTech = state.industrial?.coreTech ?? 0;
      const treasury = state.resources.treasury;
      if (
        (coreTech >= 60 && treasury >= 250) ||
        (state.core.diplomacy >= 85 && treasury >= 180)
      ) {
        return {
          kind: 'victory',
          reason: 'survival',
          turn,
          summary:
            'Bảo vệ thành công dân tộc trước thảm họa nước biển dâng nhờ siêu dự án đê biển hoặc đặc khu di tản ngoại giao!',
        };
      }
    }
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
