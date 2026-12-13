import type { Party, RegionState } from '@/types';

export interface ElectionInput {
  parties: Party[];
  voteShares: Record<string, number>;
  totalSeats: number;
  rngState: number;
  gerrymandering?: boolean;
  regions?: Record<string, RegionState>;
}

export interface ElectionResult {
  seats: Record<string, number>;
  voteShares: Record<string, number>;
  popularVoteWinnerId: string;
  seatWinnerId: string;
  wonSeatsLostPopularVote: boolean;
  rounds?: string[];
  kingmakerPartyId?: string;
  summary: string;
  nextRngState: number;
}

export function findPopularVoteWinner(
  parties: Party[],
  voteShares: Record<string, number>,
): string {
  let bestId = parties[0]?.id ?? '';
  let bestShare = -1;
  for (const p of parties) {
    const share = voteShares[p.id] ?? 0;
    if (share > bestShare) {
      bestShare = share;
      bestId = p.id;
    }
  }
  return bestId;
}

export function findSeatWinner(parties: Party[], seats: Record<string, number>): string {
  let bestId = parties[0]?.id ?? '';
  let bestSeats = -1;
  for (const p of parties) {
    const count = seats[p.id] ?? 0;
    if (count > bestSeats) {
      bestSeats = count;
      bestId = p.id;
    }
  }
  return bestId;
}

export function allocateByLargestRemainder(
  weights: Record<string, number>,
  totalSeats: number,
  partyIds: string[],
): Record<string, number> {
  const sum = partyIds.reduce((acc, id) => acc + Math.max(0, weights[id] ?? 0), 0);
  const seats: Record<string, number> = Object.fromEntries(partyIds.map((id) => [id, 0]));
  if (sum <= 0 || totalSeats <= 0) return seats;

  const remainders: { id: string; rem: number }[] = [];
  let assigned = 0;

  for (const id of partyIds) {
    const exact = (Math.max(0, weights[id] ?? 0) / sum) * totalSeats;
    const base = Math.floor(exact);
    seats[id] = base;
    assigned += base;
    remainders.push({ id, rem: exact - base });
  }

  remainders.sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < totalSeats - assigned; i++) {
    const target = remainders[i % remainders.length];
    if (target) {
      seats[target.id] += 1;
    }
  }

  return seats;
}

const IDEOLOGY_POS: Record<Party['ideology'], number> = {
  left: -2,
  centerLeft: -1,
  center: 0,
  regional: 0.2,
  centerRight: 1,
  right: 2,
  nationalist: 2.2,
  proMother: 1.5,
};

export function ideologyDistance(a: Party['ideology'], b: Party['ideology']): number {
  return Math.abs(IDEOLOGY_POS[a] - IDEOLOGY_POS[b]);
}
