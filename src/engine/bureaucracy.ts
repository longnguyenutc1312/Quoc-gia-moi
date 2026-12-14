import type { DerivedModifiers, GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';

export function setRecruitmentModel(
  state: GameState,
  model: 'meritocracy' | 'patronage',
): { state: GameState; error?: string } {
  if (state.bureaucracy.recruitment === model) {
    return { state };
  }
  const pcCost = 8;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để cải tổ chế độ công vụ.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);
  next.bureaucracy.recruitment = model;

  if (model === 'meritocracy') {
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + 6, 10, 100));
    next.factions.bureaucracy.approval = round1(
      clamp(next.factions.bureaucracy.approval - 6, 0, 100),
    );
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: 'Chuyển sang tuyển dụng công chức Thực tài (Meritocracy): tăng hiệu suất, giảm tham nhũng dài hạn.',
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    next.factions.bureaucracy.approval = round1(
      clamp(next.factions.bureaucracy.approval + 10, 0, 100),
    );
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency - 5, 10, 100));
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: 'Chuyển sang chế độ Thân hữu (Patronage): quan chức trung thành hơn nhưng hiệu suất giảm.',
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { state: next };
}

export function launchAntiCorruptionCampaign(
  state: GameState,
  intensity: 'moderate' | 'extreme',
): { state: GameState; error?: string } {
  const pcCost = intensity === 'extreme' ? 12 : 7;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để phát động thanh tra.` };
  }

  const next = structuredClone(state);
  const inspectionEffectiveness = (next.bureaucracy.stateCapture ?? 20) > 65 ? 0.5 : 1;
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);

  if (intensity === 'moderate') {
    next.macro.corruption = round1(clamp(next.macro.corruption - 6 * inspectionEffectiveness, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval + 3, 0, 100));
    next.factions.bureaucracy.approval = round1(
      clamp(next.factions.bureaucracy.approval - 5, 0, 100),
    );
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Thanh tra kỷ luật công vụ mức vừa phải (Tham nhũng -${round1(6 * inspectionEffectiveness)}, Tín nhiệm +3).`,
      },
      ...next.log,
    ].slice(0, 50);
  } else {
    next.macro.corruption = round1(clamp(next.macro.corruption - 14 * inspectionEffectiveness, 0, 100));
    next.macro.approval = round1(clamp(next.macro.approval + 6, 0, 100));
    next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 4, 0, 100));
    next.factions.bureaucracy.approval = round1(
      clamp(next.factions.bureaucracy.approval - 16, 0, 100),
    );
    // Kích hoạt tâm lý sợ sai đóng băng triển khai dự án 3 lượt
    next.hidden.chillingEffectTurns = 3;
    next.log = [
      {
        turn: next.calendar.turn,
        category: 'policy' as const,
        text: `Chiến dịch Chống tham nhũng Cực đoan: Tham nhũng -${round1(14 * inspectionEffectiveness)} nhưng kích hoạt tâm lý "Sợ sai" (đóng băng dự án 3 Quý).`,
      },
      ...next.log,
    ].slice(0, 50);
  }

  return { state: next };
}

export function isBureaucracySlowdown(state: GameState): boolean {
  return state.factions.bureaucracy.approval < 35;
}

export function applyBureaucracyTick(
  state: GameState,
  derived: DerivedModifiers,
): GameState {
  const next = structuredClone(state);

  // E-Gov tự động kích hoạt khi chính sách int_b1_t3 có hiệu lực
  if (next.policies.enacted['int_b1_t3']?.active && !next.bureaucracy.eGov) {
    next.bureaucracy.eGov = true;
    next.bureaucracy.redTape = round1(clamp(next.bureaucracy.redTape - 14, 5, 100));
  }

  if (next.bureaucracy.eGov) {
    next.bureaucracy.redTape = round1(clamp(next.bureaucracy.redTape - 0.8, 5, 100));
    next.macro.corruption = round1(clamp(next.macro.corruption - 0.4, 0, 100));
  } else {
    const redTapeDrift =
      next.bureaucracy.recruitment === 'patronage' ? 0.8 : 0.2;
    next.bureaucracy.redTape = round1(
      clamp(next.bureaucracy.redTape + redTapeDrift * derived.values.adminCostMult, 5, 100),
    );
  }

  // Chống tham nhũng thể chế: độc lập và truy tố mạnh hơn nhưng tốn thêm
  // nguồn lực; bộ phận nội bộ có hiệu quả hạn chế khi nhà nước bị chiếm đoạt.
  const capture = next.bureaucracy.stateCapture ?? 20;
  const model = next.bureaucracy.antiCorruptionModel ?? 'topDown';
  const effectiveness = model === 'independentAca' ? 0.8 : model === 'capturedAca' ? 0.15 : model === 'topDown' ? 0.45 : 0;
  const capturePenalty = capture > 65 && model === 'topDown' ? 0.5 : 1;
  const meritBonus = next.bureaucracy.recruitment === 'meritocracy' ? 0.2 : 0;
  const payBonus = next.bureaucracy.competitiveCivilPay ? 0.35 : 0;
  next.macro.corruption = round1(clamp(
    next.macro.corruption - (effectiveness + meritBonus + payBonus) * capturePenalty,
    0, 100,
  ));
  const shadowDelta = model === 'independentAca' ? -0.7 : model === 'capturedAca' ? 0.3 : model === 'topDown' ? -0.25 : 0.15;
  next.economy.shadowEconomy = round1(clamp(
    (next.economy.shadowEconomy ?? 18) + shadowDelta + (capture > 65 ? 0.2 : 0),
    0, 100,
  ));
  // Chi phí chống tham nhũng/phúc lợi công vụ được phản ánh trong payrollShare
  // qua budget.ts; state capture làm tăng rò rỉ ngân sách (cũng tại budget.ts).

  if (next.bureaucracy.recruitment === 'meritocracy') {
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency + 0.5, 15, 100));
  } else {
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency - 0.4, 15, 100));
    next.macro.corruption = round1(clamp(next.macro.corruption + 0.5, 0, 100));
  }

  // Sức ỳ quan liêu "Cù nhầy" khi bộ máy bất mãn
  if (isBureaucracySlowdown(next)) {
    next.bureaucracy.efficiency = round1(clamp(next.bureaucracy.efficiency - 1.2, 15, 100));
    next.resources.intelAccuracy = round1(clamp(next.resources.intelAccuracy - 1.5, 15, 100));
  }

  return next;
}
