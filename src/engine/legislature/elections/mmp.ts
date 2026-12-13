import { runFptpElection } from './fptp';
import { runPrElection } from './pr';
import {
  findPopularVoteWinner,
  findSeatWinner,
  type ElectionInput,
  type ElectionResult,
} from './types';

/**
 * Bầu cử Hỗn hợp (MMP - Mixed-Member Proportional):
 * 50% ghế khu vực bầu theo FPTP, 50% ghế danh sách bù theo tỷ lệ PR (ngưỡng 5%)
 * để tổng ghế Quốc hội cân bằng sát với tỷ lệ phiếu bầu toàn quốc.
 */
export function runMmpElection(input: ElectionInput): ElectionResult {
  const districtSeatsCount = Math.floor(input.totalSeats / 2);
  const listSeatsCount = input.totalSeats - districtSeatsCount;

  const fptpRes = runFptpElection({
    ...input,
    totalSeats: districtSeatsCount,
  });

  const fullPrTarget = runPrElection({
    ...input,
    totalSeats: input.totalSeats,
    rngState: fptpRes.nextRngState,
  });

  // Bù ghế danh sách sao cho tổng ghế tiến sát mục tiêu PR
  const deficits: Record<string, number> = {};
  let totalDeficit = 0;
  for (const p of input.parties) {
    const gap = Math.max(0, (fullPrTarget.seats[p.id] ?? 0) - (fptpRes.seats[p.id] ?? 0));
    deficits[p.id] = gap;
    totalDeficit += gap;
  }

  const seats: Record<string, number> = Object.fromEntries(
    input.parties.map((p) => [p.id, fptpRes.seats[p.id] ?? 0]),
  );

  if (totalDeficit > 0) {
    let assignedList = 0;
    const remainders: { id: string; rem: number }[] = [];
    for (const p of input.parties) {
      const exact = (deficits[p.id] / totalDeficit) * listSeatsCount;
      const base = Math.floor(exact);
      seats[p.id] += base;
      assignedList += base;
      remainders.push({ id: p.id, rem: exact - base });
    }
    remainders.sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < listSeatsCount - assignedList; i++) {
      const target = remainders[i % remainders.length];
      if (target) seats[target.id] += 1;
    }
  } else {
    const fallbackList = runPrElection({
      ...input,
      totalSeats: listSeatsCount,
      rngState: fptpRes.nextRngState,
    });
    for (const p of input.parties) {
      seats[p.id] += fallbackList.seats[p.id] ?? 0;
    }
  }

  const popularVoteWinnerId = findPopularVoteWinner(input.parties, input.voteShares);
  const seatWinnerId = findSeatWinner(input.parties, seats);

  return {
    seats,
    voteShares: input.voteShares,
    popularVoteWinnerId,
    seatWinnerId,
    wonSeatsLostPopularVote: seatWinnerId !== popularVoteWinnerId,
    kingmakerPartyId: fullPrTarget.kingmakerPartyId,
    summary: 'Bầu cử Hỗn hợp (MMP): Kết hợp đại diện khu vực (50%) và bù tỷ lệ toàn quốc (50%).',
    nextRngState: fptpRes.nextRngState,
  };
}
