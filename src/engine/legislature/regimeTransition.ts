import type { GameState, RegimeTransitionDirection, RegimeTransitionState, VetoStrategy } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { isAuthoritarianRegime } from '@/engine/setup/validateSetup';

export const createRegimeTransitionState = (): RegimeTransitionState => ({
  active: false,
  direction: null,
  step: 1,
  risk: 0,
  vetoStrategy: null,
  stepsCompleted: [],
  history: [],
  reactionTurns: 0,
});

export function canBeginRegimeTransition(state: GameState, direction: RegimeTransitionDirection): { ok: boolean; reason?: string } {
  const authoritarian = isAuthoritarianRegime(state.setup.regime);
  if (direction === 'backsliding' && (authoritarian || state.setup.regime === 'directorial')) {
    return { ok: false, reason: 'Chính thể hiện tại đã tập quyền hoặc không thuộc nhóm dân chủ chuyển đổi.' };
  }
  if (direction === 'democratization' && !authoritarian) {
    return { ok: false, reason: 'Chỉ có thể khởi xướng chuyển giao dân chủ từ chính thể chuyên chế, quân sự, độc đảng hoặc thần quyền.' };
  }
  if (state.regimeTransition?.active) return { ok: false, reason: 'Một tiến trình chuyển hóa thể chế đang diễn ra.' };
  if (state.resources.politicalCapital < 8) return { ok: false, reason: 'Cần ít nhất 8 Vốn Chính trị để triệu tập Hội nghị Quốc sự.' };
  const majority = state.legislature.parliament.parties
    .filter((party) => party.isPlayer || party.inGovernment)
    .reduce((sum, party) => sum + party.seats, 0) >= state.legislature.parliament.majorityThreshold;
  const pressure = state.macro.approval < 48 || state.hidden.trueUnrest >= 45 || state.core.population < 45;
  if (!majority && !pressure && !state.judiciary.emergencyActive) {
    return { ok: false, reason: 'Cần đa số ghế, áp lực xã hội rõ rệt hoặc tình trạng khẩn cấp để mở cửa sổ cải cách.' };
  }
  return { ok: true };
}

export function beginRegimeTransition(state: GameState, direction: RegimeTransitionDirection): { ok: boolean; state: GameState; error?: string } {
  const check = canBeginRegimeTransition(state, direction);
  if (!check.ok) return { ok: false, state, error: check.reason };
  const next = structuredClone(state);
  const majority = next.legislature.parliament.parties
    .filter((party) => party.isPlayer || party.inGovernment)
    .reduce((sum, party) => sum + party.seats, 0) >= next.legislature.parliament.majorityThreshold;
  const pressure = next.macro.approval < 48 || next.hidden.trueUnrest >= 45 || next.core.population < 45;
  next.resources.politicalCapital = round1(next.resources.politicalCapital - 8);
  next.regimeTransition ??= createRegimeTransitionState();
  next.regimeTransition.active = true;
  next.regimeTransition.direction = direction;
  next.regimeTransition.step = 2;
  next.regimeTransition.stepsCompleted = [1];
  next.regimeTransition.vetoStrategy = null;
  next.regimeTransition.reactionTurns = 0;
  next.regimeTransition.risk = direction === 'backsliding'
    ? round1(clamp(24 + (100 - next.core.ruleOfLaw) * 0.22 + (majority ? -8 : 8), 5, 75))
    : round1(clamp(30 + next.factions.military.power * 0.25 + (majority ? -10 : 8) - (pressure ? 8 : 0), 10, 85));
  if (direction === 'backsliding') {
    next.judiciary.emergencyActive = true;
    next.judiciary.emergencyTurns = 0;
    next.log.unshift({ turn: next.calendar.turn, category: 'court', text: 'Hội nghị Quốc sự mở tiến trình chuyển hóa thể chế giữa nhiệm kỳ theo hướng xói mòn dân chủ.' });
  } else {
    next.log.unshift({ turn: next.calendar.turn, category: 'court', text: 'Hội nghị Quốc sự mở tiến trình chuyển giao dân chủ với các bảo đảm chuyển tiếp cho lực lượng cũ.' });
  }
  next.log = next.log.slice(0, 50);
  return { ok: true, state: next };
}

export function applyRegimeTransitionStep(state: GameState, step: 2 | 3 | 4, strategy?: VetoStrategy): { ok: boolean; state: GameState; error?: string } {
  const current = state.regimeTransition;
  if (!current?.active || current.step !== step || !current.direction) {
    return { ok: false, state, error: 'Bước chuyển hóa chưa sẵn sàng hoặc đã được xử lý.' };
  }
  const next = structuredClone(state);
  const tx = next.regimeTransition!;
  const backsliding = tx.direction === 'backsliding';
  if (step === 2) {
    if (!strategy) return { ok: false, state, error: 'Hãy chọn một chiến thuật xử lý điểm phủ quyết.' };
    if (next.resources.politicalCapital < 5) return { ok: false, state, error: 'Cần 5 Vốn Chính trị để xử lý điểm phủ quyết.' };
    next.resources.politicalCapital = round1(next.resources.politicalCapital - 5);
    tx.vetoStrategy = strategy;
    if (strategy === 'personnel') {
      tx.risk = round1(clamp(tx.risk + (backsliding ? -10 : 4), 0, 100));
      next.judiciary.judgesTotal = Math.min(15, next.judiciary.judgesTotal + 2);
      next.judiciary.judgesLoyal = Math.min(next.judiciary.judgesTotal, next.judiciary.judgesLoyal + (backsliding ? 2 : 0));
      next.factions.bureaucracy.approval = round1(clamp(next.factions.bureaucracy.approval + 3, 0, 100));
    } else if (strategy === 'bypass') {
      tx.risk = round1(clamp(tx.risk + 13, 0, 100));
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 4, 0, 100));
      next.factions.bureaucracy.approval = round1(clamp(next.factions.bureaucracy.approval - 5, 0, 100));
    } else {
      tx.risk = round1(clamp(tx.risk + (backsliding ? 8 : -18), 0, 100));
      next.factions.military.approval = round1(clamp(next.factions.military.approval + 8, 0, 100));
      next.factions.military.power = round1(clamp(next.factions.military.power + 4, 0, 100));
      if (!backsliding) next.judiciary.emergencyActive = false;
    }
    tx.stepsCompleted.push(2);
    tx.step = 3;
  } else if (step === 3) {
    if (next.resources.politicalCapital < 6) return { ok: false, state, error: 'Cần 6 Vốn Chính trị để khóa quy tắc chuyển tiếp.' };
    next.resources.politicalCapital = round1(next.resources.politicalCapital - 6);
    if (backsliding) {
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 6, 0, 100));
      next.media.censorship = round1(clamp(next.media.censorship + 25, 0, 100));
      next.media.model = 'stateCensorship';
      tx.risk = round1(clamp(tx.risk + 8, 0, 100));
    } else {
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw + 5, 0, 100));
      next.judiciary.emergencyActive = false;
      next.macro.stability = round1(clamp(next.macro.stability - 3, 0, 100));
      tx.risk = round1(clamp(tx.risk + 5, 0, 100));
    }
    tx.stepsCompleted.push(3);
    tx.step = 4;
    tx.reactionTurns = 1;
  } else {
    const oldRegime = next.setup.regime;
    const militaryRisk = backsliding ? 0 : next.factions.military.power * 0.25 - next.factions.military.approval * 0.12;
    const finalRisk = clamp(tx.risk + militaryRisk - (next.core.ruleOfLaw - 50) * (backsliding ? 0.12 : 0.08), 0, 100);
    const succeeds = finalRisk < 68;
    if (succeeds) {
      next.setup.regime = backsliding ? (oldRegime === 'parliamentary' ? 'oneParty' : 'presidential') : 'parliamentary';
      next.setup.constitutionalReview = backsliding ? 'dependentCourt' : 'independentCourt';
      next.setup.electoralSystem = backsliding ? (next.setup.regime === 'oneParty' ? 'none' : 'twoRound') : 'pr';
      if (backsliding) {
        next.media.model = 'stateCensorship';
        next.media.censorship = Math.max(65, next.media.censorship);
        next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - 5, 0, 100));
        next.factions.oligarchs.approval = round1(clamp(next.factions.oligarchs.approval + 5, 0, 100));
        next.factions.international.approval = round1(clamp(next.factions.international.approval - 10, 0, 100));
      } else {
        next.media.model = 'free';
        next.media.censorship = Math.min(15, next.media.censorship);
        next.media.trust = round1(clamp(next.media.trust + 8, 0, 100));
        next.factions.military.power = round1(clamp(next.factions.military.power - 5, 0, 100));
        next.factions.international.approval = round1(clamp(next.factions.international.approval + 8, 0, 100));
      }
      next.legislature.parliament.lastElectionTurn = next.calendar.turn;
      next.legislature.parliament.coalition = next.legislature.parliament.parties.filter((p) => p.inGovernment).map((p) => p.id);
      next.legislature.parliament.majorityThreshold = Math.floor(next.legislature.parliament.totalSeats / 2) + 1;
    } else {
      next.macro.stability = round1(clamp(next.macro.stability - 12, 0, 100));
      next.core.ruleOfLaw = round1(clamp(next.core.ruleOfLaw - (backsliding ? 4 : 12), 0, 100));
      next.factions.military.power = round1(clamp(next.factions.military.power + (backsliding ? 0 : 12), 0, 100));
      if (!backsliding && next.factions.military.power > 75) {
        next.outcome = { kind: 'gameOver', reason: 'coup', turn: next.calendar.turn, summary: 'Chuyển giao đổ vỡ; quân đội đảo chính giữa khủng hoảng hiến pháp.' };
        next.status = 'gameOver';
      }
    }
    tx.active = false;
    tx.stepsCompleted.push(4);
    tx.history.push({ direction: tx.direction!, fromRegime: oldRegime, toRegime: succeeds ? next.setup.regime : oldRegime, turn: next.calendar.turn, outcome: succeeds ? 'completed' : 'failed' });
    next.dynasty ??= { generation: 1, totalYearsElapsed: 0, previousLeaders: [], inheritedBuffs: [] };
    next.dynasty.regimeTransitions ??= [];
    next.dynasty.regimeTransitions.push(tx.history[tx.history.length - 1]);
    tx.step = 1;
    tx.reactionTurns = 0;
    next.judiciary.emergencyActive = false;
    next.log.unshift({ turn: next.calendar.turn, category: 'court', text: succeeds
      ? `Hoàn tất chuyển hóa thể chế: ${oldRegime} → ${next.setup.regime}; thay đổi được ghi vào hồ sơ lịch sử.`
      : 'Chuyển hóa thể chế thất bại trước phản ứng chính trị; ổn định và pháp quyền suy giảm.' });
    next.log = next.log.slice(0, 50);
  }
  return { ok: true, state: next };
}

export function tickRegimeTransition(state: GameState): GameState {
  if (!state.regimeTransition?.active || state.regimeTransition.reactionTurns <= 0) return state;
  const next = structuredClone(state);
  const transition = next.regimeTransition!;
  transition.reactionTurns -= 1;
  transition.risk = round1(clamp(transition.risk + (transition.direction === 'democratization' ? next.factions.military.power * 0.025 : 1), 0, 100));
  next.macro.stability = round1(clamp(next.macro.stability - (transition.direction === 'democratization' ? 1.5 : 0.5), 0, 100));
  next.macro.approval = round1(clamp(next.macro.approval - 1, 0, 100));
  next.log.unshift({ turn: next.calendar.turn, category: 'court', text: `Phản ứng xã hội trước chuyển hóa thể chế: rủi ro hiện ở ${transition.risk.toFixed(0)}%.` });
  next.log = next.log.slice(0, 50);
  return next;
}
