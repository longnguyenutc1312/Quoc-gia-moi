import type { BudgetPromise, GameState, MinistryId } from '@/types';
import { MINISTRY_MAP } from '@/data';
import { clamp, round1 } from '@/engine/core/math';

export function getCoalitionSeats(state: GameState): number {
  return state.legislature.parliament.parties
    .filter((p) => p.inGovernment)
    .reduce((acc, p) => acc + p.seats, 0);
}

export function negotiateCoalition(
  state: GameState,
  partyId: string,
  promiseMinistry?: MinistryId,
): { state: GameState; error?: string } {
  const party = state.legislature.parliament.parties.find((p) => p.id === partyId);
  if (!party) {
    return { state, error: 'Không tìm thấy đảng phái.' };
  }
  if (party.inGovernment) {
    return { state, error: `${party.name} đã ở trong liên minh cầm quyền.` };
  }

  const pcCost = promiseMinistry ? 5 : 10;
  if (state.resources.politicalCapital < pcCost) {
    return { state, error: `Cần ${pcCost} Vốn chính trị để thương lượng liên minh.` };
  }

  const next = structuredClone(state);
  next.resources.politicalCapital = round1(next.resources.politicalCapital - pcCost);

  const target = next.legislature.parliament.parties.find((p) => p.id === partyId)!;
  target.inGovernment = true;
  target.loyalty = round1(clamp(target.loyalty + 20, 0, 100));

  if (!next.legislature.parliament.coalition.includes(partyId)) {
    next.legislature.parliament.coalition.push(partyId);
  }

  if (promiseMinistry) {
    const promise: BudgetPromise = {
      id: `coalition-${partyId}-${next.calendar.turn}`,
      target: promiseMinistry,
      amount: 115,
      dueTurn: next.calendar.turn + 1,
      partyId,
      kept: null,
    };
    next.legislature.promises.push(promise);
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'election' as const,
      text: promiseMinistry
        ? `Kết nạp ${target.name} (+${target.seats} ghế) vào liên minh kèm cam kết ưu tiên ngân sách ${MINISTRY_MAP[promiseMinistry].name} >= 115%.`
        : `Kết nạp ${target.name} (+${target.seats} ghế) vào liên minh cầm quyền.`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next };
}

export function evaluateBudgetPromises(state: GameState): GameState {
  const next = structuredClone(state);
  const currentTurn = next.calendar.turn;

  for (const promise of next.legislature.promises) {
    if (promise.kept !== null || promise.dueTurn > currentTurn) continue;

    const ministryPct =
      next.economy.budget[promise.target as MinistryId] ?? 0;
    const party = next.legislature.parliament.parties.find((p) => p.id === promise.partyId);

    if (ministryPct >= promise.amount) {
      promise.kept = true;
      if (party) {
        party.loyalty = round1(clamp(party.loyalty + 10, 0, 100));
      }
      next.log = [
        {
          turn: currentTurn,
          category: 'election' as const,
          text: `Giữ đúng cam kết ngân sách với ${party?.name ?? 'đảng đối tác'} (Trung thành +10).`,
        },
        ...next.log,
      ].slice(0, 50);
    } else {
      promise.kept = false;
      if (party) {
        party.loyalty = round1(clamp(party.loyalty - 25, 0, 100));
      }
      next.macro.approval = round1(clamp(next.macro.approval - 5, 0, 100));
      next.log = [
        {
          turn: currentTurn,
          category: 'election' as const,
          text: `Thất hứa ngân sách với ${party?.name ?? 'đảng đối tác'}! Độ trung thành giảm mạnh (-25).`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  return next;
}

export function checkCoalitionStability(state: GameState): {
  state: GameState;
  collapsed: boolean;
} {
  const next = structuredClone(state);
  let withdrew = false;

  for (const party of next.legislature.parliament.parties) {
    if (party.inGovernment && !party.isPlayer && party.loyalty < 20) {
      party.inGovernment = false;
      next.legislature.parliament.coalition = next.legislature.parliament.coalition.filter(
        (id) => id !== party.id,
      );
      withdrew = true;
      next.log = [
        {
          turn: next.calendar.turn,
          category: 'election' as const,
          text: `${party.name} rút khỏi liên minh cầm quyền do bất mãn!`,
        },
        ...next.log,
      ].slice(0, 50);
    }
  }

  const seats = getCoalitionSeats(next);
  const isParliamentary =
    next.setup.regime === 'parliamentary' ||
    next.setup.regime === 'constitutionalMonarchy';

  const collapsed =
    withdrew && isParliamentary && seats < next.legislature.parliament.majorityThreshold;

  return { state: next, collapsed };
}
