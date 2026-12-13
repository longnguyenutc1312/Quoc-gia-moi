import {
  allocateByLargestRemainder,
  findPopularVoteWinner,
  findSeatWinner,
  ideologyDistance,
  type ElectionInput,
  type ElectionResult,
} from './types';

/**
 * Bầu cử Hai vòng (Two-Round System):
 * Nếu không đảng nào vượt 50% ở vòng 1, 2 đảng cao nhất vào vòng 2.
 * Các đảng bị loại dồn phiếu theo khoảng cách hệ tư tưởng.
 */
export function runTwoRoundElection(input: ElectionInput): ElectionResult {
  const sorted = [...input.parties].sort(
    (a, b) => (input.voteShares[b.id] ?? 0) - (input.voteShares[a.id] ?? 0),
  );
  const leader = sorted[0];
  const leaderShare = leader ? (input.voteShares[leader.id] ?? 0) : 0;
  const rounds: string[] = [];

  if (sorted.length < 2 || leaderShare > 50) {
    const seats = allocateByLargestRemainder(
      input.voteShares,
      input.totalSeats,
      input.parties.map((p) => p.id),
    );
    const popularVoteWinnerId = findPopularVoteWinner(input.parties, input.voteShares);
    const seatWinnerId = findSeatWinner(input.parties, seats);
    rounds.push(`Vòng 1: ${leader?.name ?? 'Đảng dẫn đầu'} vượt mốc 50% (${leaderShare.toFixed(1)}%).`);
    return {
      seats,
      voteShares: input.voteShares,
      popularVoteWinnerId,
      seatWinnerId,
      wonSeatsLostPopularVote: seatWinnerId !== popularVoteWinnerId,
      rounds,
      summary: 'Bầu cử Hai vòng: Thắng tuyệt đối ngay từ Vòng 1.',
      nextRngState: input.rngState,
    };
  }

  const finalistA = sorted[0];
  const finalistB = sorted[1];
  const r2Votes: Record<string, number> = {
    [finalistA.id]: input.voteShares[finalistA.id] ?? 0,
    [finalistB.id]: input.voteShares[finalistB.id] ?? 0,
  };

  for (const eliminated of sorted.slice(2)) {
    const share = input.voteShares[eliminated.id] ?? 0;
    const distA = ideologyDistance(eliminated.ideology, finalistA.ideology);
    const distB = ideologyDistance(eliminated.ideology, finalistB.ideology);
    // Dồn phiếu 75% cho ứng viên gần hệ tư tưởng hơn, 25% cho đối thủ
    if (distA <= distB) {
      r2Votes[finalistA.id] += share * 0.75;
      r2Votes[finalistB.id] += share * 0.25;
    } else {
      r2Votes[finalistB.id] += share * 0.75;
      r2Votes[finalistA.id] += share * 0.25;
    }
  }

  rounds.push(
    `Vòng 1: ${finalistA.name} (${(input.voteShares[finalistA.id] ?? 0).toFixed(1)}%) và ${finalistB.name} (${(input.voteShares[finalistB.id] ?? 0).toFixed(1)}%) vào Vòng 2.`,
  );
  rounds.push(
    `Vòng 2: ${finalistA.name} ${r2Votes[finalistA.id].toFixed(1)}% vs ${finalistB.name} ${r2Votes[finalistB.id].toFixed(1)}%.`,
  );

  // Chia ghế Quốc hội kết hợp 60% kết quả Vòng 2 + 40% tỷ lệ Vòng 1 để giữ đại diện cho các đảng khác
  const seatWeights: Record<string, number> = {};
  for (const p of input.parties) {
    const r1 = input.voteShares[p.id] ?? 0;
    const r2 = r2Votes[p.id] ?? 0;
    seatWeights[p.id] = r2 * 0.65 + r1 * 0.35;
  }

  const seats = allocateByLargestRemainder(
    seatWeights,
    input.totalSeats,
    input.parties.map((p) => p.id),
  );
  const popularVoteWinnerId = findPopularVoteWinner(input.parties, input.voteShares);
  const seatWinnerId = findSeatWinner(input.parties, seats);

  return {
    seats,
    voteShares: input.voteShares,
    popularVoteWinnerId,
    seatWinnerId,
    wonSeatsLostPopularVote: seatWinnerId !== popularVoteWinnerId,
    rounds,
    summary: `Bầu cử Hai vòng: Hai ứng viên dẫn đầu bước vào Vòng 2 liên minh dồn phiếu.`,
    nextRngState: input.rngState,
  };
}
