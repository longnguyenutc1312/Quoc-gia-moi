import { nextFloat } from '@/engine/core/rng';
import {
  allocateByLargestRemainder,
  findPopularVoteWinner,
  findSeatWinner,
  type ElectionInput,
  type ElectionResult,
} from './types';

/**
 * Bầu cử qua Cử tri đoàn (Electoral College):
 * Chia phiếu đại cử tri theo tỷ lệ dân số các vùng lãnh thổ;
 * đảng thắng cao nhất ở mỗi vùng ăn trọn đại cử tri vùng đó (Winner-takes-all).
 */
export function runElectoralCollegeElection(input: ElectionInput): ElectionResult {
  let rng = input.rngState;
  const partyIds = input.parties.map((p) => p.id);
  const regionList = Object.values(input.regions ?? {});

  // Nếu thiếu dữ liệu vùng, chia thành 6 bang giả lập cân bằng
  const states =
    regionList.length > 0
      ? regionList.map((r) => ({
          id: r.id,
          name: r.name,
          pop: Math.max(10, r.population),
          discontent: r.discontent,
        }))
      : [
          { id: 'r1', name: 'Vùng 1', pop: 30, discontent: 20 },
          { id: 'r2', name: 'Vùng 2', pop: 25, discontent: 25 },
          { id: 'r3', name: 'Vùng 3', pop: 20, discontent: 30 },
          { id: 'r4', name: 'Vùng 4', pop: 15, discontent: 35 },
          { id: 'r5', name: 'Vùng 5', pop: 10, discontent: 40 },
        ];

  const statePopMap = Object.fromEntries(states.map((s) => [s.id, s.pop]));
  const electorsPerState = allocateByLargestRemainder(
    statePopMap,
    input.totalSeats,
    states.map((s) => s.id),
  );

  const seats: Record<string, number> = Object.fromEntries(partyIds.map((id) => [id, 0]));

  for (const st of states) {
    let winnerId = partyIds[0];
    let bestScore = -1;

    for (const p of input.parties) {
      const { value, nextState } = nextFloat(rng);
      rng = nextState;
      const base = input.voteShares[p.id] ?? 0;
      const discontentShift = p.isPlayer ? -st.discontent * 0.14 : st.discontent * 0.08;
      const regionalTilt = (value - 0.5) * 14;
      const score = base + discontentShift + regionalTilt;
      if (score > bestScore) {
        bestScore = score;
        winnerId = p.id;
      }
    }

    seats[winnerId] += electorsPerState[st.id] ?? 0;
  }

  const popularVoteWinnerId = findPopularVoteWinner(input.parties, input.voteShares);
  const seatWinnerId = findSeatWinner(input.parties, seats);
  const wonSeatsLostPopularVote = seatWinnerId !== popularVoteWinnerId;

  return {
    seats,
    voteShares: input.voteShares,
    popularVoteWinnerId,
    seatWinnerId,
    wonSeatsLostPopularVote,
    summary: wonSeatsLostPopularVote
      ? 'Bầu cử Cử tri đoàn: Thắng đa số đại cử tri tại các bang chiến địa dù thua tổng phiếu phổ thông.'
      : 'Bầu cử Cử tri đoàn: Tập trung thắng trọn đại cử tri tại các vùng đông dân và chiến địa.',
    nextRngState: rng,
  };
}
