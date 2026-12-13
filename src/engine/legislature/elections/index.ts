import type { ElectoralSystemId, GameState } from '@/types';
import { clamp, round1 } from '@/engine/core/math';
import { nextFloat } from '@/engine/core/rng';
import { runElectoralCollegeElection } from './electoralCollege';
import { runFptpElection } from './fptp';
import { runMmpElection } from './mmp';
import { runPrElection } from './pr';
import { runRcvElection } from './rcv';
import { runTwoRoundElection } from './twoRound';
import type { ElectionResult } from './types';

export * from './types';
export { runFptpElection } from './fptp';
export { runPrElection } from './pr';
export { runTwoRoundElection } from './twoRound';
export { runRcvElection } from './rcv';
export { runMmpElection } from './mmp';
export { runElectoralCollegeElection } from './electoralCollege';

export function computeVoteShares(state: GameState): {
  voteShares: Record<string, number>;
  nextRngState: number;
} {
  let rng = state.rngState;
  const parties = state.legislature.parliament.parties;
  const raw: Record<string, number> = {};

  for (const p of parties) {
    const { value, nextState } = nextFloat(rng);
    rng = nextState;

    if (p.isPlayer) {
      const approvalBoost = (state.macro.approval - 50) * 0.45;
      const economyBoost = (state.macro.gdpGrowth - 2) * 1.4;
      const scandalDrag = state.hidden.scandalHeat * 0.22;
      const noise = (value - 0.5) * 6;
      raw[p.id] = clamp(44 + approvalBoost + economyBoost - scandalDrag + noise, 10, 78);
    } else if (p.ideology === 'regional') {
      const unrestBoost =
        Object.values(state.regions).reduce((acc, r) => acc + (r.hasIdentity ? r.discontent : 0), 0) *
        0.08;
      raw[p.id] = clamp(6 + unrestBoost + (value - 0.5) * 4, 3, 25);
    } else if (p.ideology === 'nationalist') {
      raw[p.id] = clamp(
        10 + state.macro.polarization * 0.14 + (value - 0.5) * 4,
        4,
        32,
      );
    } else {
      const oppBase = 26 + (55 - state.macro.approval) * 0.28 + state.hidden.scandalHeat * 0.1;
      raw[p.id] = clamp(oppBase + (value - 0.5) * 6, 8, 55);
    }
  }

  const total = Object.values(raw).reduce((acc, v) => acc + v, 0);
  const voteShares: Record<string, number> = {};
  for (const p of parties) {
    voteShares[p.id] = total > 0 ? round1((raw[p.id] / total) * 100) : 0;
  }

  return { voteShares, nextRngState: rng };
}

export function runElectionBySystem(
  system: ElectoralSystemId,
  state: GameState,
  voteShares: Record<string, number>,
  options?: { gerrymandering?: boolean },
): ElectionResult {
  const input = {
    parties: state.legislature.parliament.parties,
    voteShares,
    totalSeats: state.legislature.parliament.totalSeats,
    rngState: state.rngState,
    gerrymandering: options?.gerrymandering ?? Boolean(state.events.flags['gerrymandering_next']),
    regions: state.regions,
  };

  switch (system) {
    case 'fptp':
      return runFptpElection(input);
    case 'pr':
      return runPrElection(input);
    case 'twoRound':
      return runTwoRoundElection(input);
    case 'rcv':
      return runRcvElection(input);
    case 'mmp':
      return runMmpElection(input);
    case 'electoralCollege':
      return runElectoralCollegeElection(input);
    case 'none':
    default:
      return {
        seats: Object.fromEntries(input.parties.map((p) => [p.id, p.seats])),
        voteShares,
        popularVoteWinnerId: input.parties[0]?.id ?? 'ruling',
        seatWinnerId: input.parties[0]?.id ?? 'ruling',
        wonSeatsLostPopularVote: false,
        summary: 'Chế độ không tổ chức bầu cử đa đảng.',
        nextRngState: state.rngState,
      };
  }
}

export interface RunElectionOutcome {
  state: GameState;
  result: ElectionResult;
  playerLostElection: boolean;
}

export function runElection(
  state: GameState,
  options?: { gerrymandering?: boolean; earlyElection?: boolean },
): RunElectionOutcome {
  const next = structuredClone(state);
  if (next.setup.electoralSystem === 'none') {
    const result = runElectionBySystem('none', next, { ruling: 100 });
    return { state: next, result, playerLostElection: false };
  }

  const { voteShares, nextRngState } = computeVoteShares(next);
  next.rngState = nextRngState;

  const result = runElectionBySystem(next.setup.electoralSystem, next, voteShares, options);
  next.rngState = result.nextRngState;
  delete next.events.flags['gerrymandering_next'];

  const updatedParties = next.legislature.parliament.parties.map((p) => ({
    ...p,
    seats: result.seats[p.id] ?? 0,
    voteShare: result.voteShares[p.id] ?? 0,
  }));

  const playerParty = updatedParties.find((p) => p.isPlayer);
  const playerSeats = playerParty?.seats ?? 0;
  const majority = next.legislature.parliament.majorityThreshold;

  // Xây dựng liên minh nếu đảng người chơi dẫn đầu nhưng chưa đủ quá bán
  let coalitionIds = playerParty ? [playerParty.id] : [];
  let coalitionSeats = playerSeats;
  if (playerParty && result.seatWinnerId === playerParty.id && coalitionSeats < majority) {
    const allies = updatedParties
      .filter((p) => !p.isPlayer && p.seats > 0)
      .sort((a, b) => b.loyalty - a.loyalty);
    for (const ally of allies) {
      if (coalitionSeats >= majority) break;
      if (ally.loyalty >= 45) {
        coalitionIds.push(ally.id);
        coalitionSeats += ally.seats;
      }
    }
  }

  for (const p of updatedParties) {
    p.inGovernment = coalitionIds.includes(p.id);
  }

  next.legislature.parliament.parties = updatedParties;
  next.legislature.parliament.coalition = coalitionIds;
  next.legislature.parliament.lastElectionTurn = next.calendar.turn;
  next.calendar.turnsUntilElection = 16;
  next.calendar.termNumber += 1;

  const isSemiPresidential = next.setup.regime === 'semiPresidential';
  const isPresidential = next.setup.regime === 'presidential';
  const oppWonParliament = coalitionSeats < majority;

  if (isSemiPresidential && oppWonParliament) {
    next.legislature.parliament.cohabitation = true;
  } else if (!oppWonParliament) {
    next.legislature.parliament.cohabitation = false;
  }

  if (result.wonSeatsLostPopularVote) {
    next.macro.stability = round1(clamp(next.macro.stability - 8, 0, 100));
    next.macro.polarization = round1(clamp(next.macro.polarization + 6, 0, 100));
  }

  // Tổng thống mất đa số Quốc hội không thua ngay (sống trong gridlock),
  // Bán tổng thống bước vào Cohabitation, còn Đại nghị mất đa số thì thất cử.
  const playerLostElection =
    !isPresidential && !isSemiPresidential && oppWonParliament;

  if (!playerLostElection) {
    next.resources.politicalCapital = round1(clamp(next.resources.politicalCapital + 15, 0, 100));
  }

  next.log = [
    {
      turn: next.calendar.turn,
      category: 'election' as const,
      text: `${options?.earlyElection ? 'Bầu cử sớm: ' : 'Tổng tuyển cử: '}Đảng cầm quyền đạt ${playerSeats}/${next.legislature.parliament.totalSeats} ghế (${result.summary})`,
    },
    ...next.log,
  ].slice(0, 50);

  return { state: next, result, playerLostElection };
}
