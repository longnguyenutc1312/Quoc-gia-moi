import {
  findPopularVoteWinner,
  findSeatWinner,
  type ElectionInput,
  type ElectionResult,
} from './types';

const PR_THRESHOLD = 5;

/**
 * Bầu cử Tỷ lệ (PR - Proportional Representation) theo phương pháp D'Hondt
 * kết hợp ngưỡng tối thiểu 5%. Phát hiện đảng nhỏ "Kingmaker" (6%–15% ghế)
 * khi không có đảng nào tự chiếm quá bán.
 */
export function runPrElection(input: ElectionInput): ElectionResult {
  const seats: Record<string, number> = Object.fromEntries(
    input.parties.map((p) => [p.id, 0]),
  );

  const eligible = input.parties.filter((p) => (input.voteShares[p.id] ?? 0) >= PR_THRESHOLD);
  const pool = eligible.length > 0 ? eligible : input.parties;

  // Thuật toán D'Hondt: mỗi ghế tiếp theo trao cho đảng có thương số voteShare / (seats + 1) cao nhất
  for (let i = 0; i < input.totalSeats; i++) {
    let bestId = pool[0].id;
    let bestQuotient = -1;
    for (const p of pool) {
      const votes = input.voteShares[p.id] ?? 0;
      const quotient = votes / (seats[p.id] + 1);
      if (quotient > bestQuotient) {
        bestQuotient = quotient;
        bestId = p.id;
      }
    }
    seats[bestId] += 1;
  }

  const popularVoteWinnerId = findPopularVoteWinner(input.parties, input.voteShares);
  const seatWinnerId = findSeatWinner(input.parties, seats);
  const winnerSeats = seats[seatWinnerId] ?? 0;
  const majority = Math.floor(input.totalSeats / 2) + 1;

  let kingmakerPartyId: string | undefined;
  if (winnerSeats < majority) {
    const candidate = input.parties
      .filter((p) => !p.isPlayer && seats[p.id] >= 5 && seats[p.id] <= 18)
      .sort((a, b) => seats[b.id] - seats[a.id])[0];
    kingmakerPartyId = candidate?.id;
  }

  return {
    seats,
    voteShares: input.voteShares,
    popularVoteWinnerId,
    seatWinnerId,
    wonSeatsLostPopularVote: seatWinnerId !== popularVoteWinnerId,
    kingmakerPartyId,
    summary: kingmakerPartyId
      ? 'Bầu cử PR (D\'Hondt): Không đảng nào quá bán, đảng nhỏ nắm vai trò Kingmaker định đoạt liên minh.'
      : 'Bầu cử PR (D\'Hondt, ngưỡng 5%): Số ghế phản ánh sát tỷ lệ phiếu bầu toàn quốc.',
    nextRngState: input.rngState,
  };
}
