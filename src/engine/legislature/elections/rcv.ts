import {
  allocateByLargestRemainder,
  findPopularVoteWinner,
  findSeatWinner,
  ideologyDistance,
  type ElectionInput,
  type ElectionResult,
} from './types';

/**
 * Bầu cử Xếp hạng (RCV - Ranked-Choice Voting / Instant-Runoff):
 * Loại dần đảng ít phiếu nhất và chuyển phiếu sang ứng viên kế cận về hệ tư tưởng.
 * Thường có lợi cho các đảng trung dung / ôn hòa nhờ nhận được nhiều phiếu ưu tiên thứ 2.
 */
export function runRcvElection(input: ElectionInput): ElectionResult {
  const active = new Map<string, number>();
  for (const p of input.parties) {
    active.set(p.id, input.voteShares[p.id] ?? 0);
  }

  const partyMap = Object.fromEntries(input.parties.map((p) => [p.id, p]));
  const rounds: string[] = [];

  while (active.size > 2) {
    let total = 0;
    let topId = '';
    let topVal = -1;
    let lowId = '';
    let lowVal = Infinity;

    for (const [id, val] of active.entries()) {
      total += val;
      if (val > topVal) {
        topVal = val;
        topId = id;
      }
      if (val < lowVal) {
        lowVal = val;
        lowId = id;
      }
    }

    if (total > 0 && topVal / total > 0.5) {
      rounds.push(`${partyMap[topId]?.name ?? topId} đạt quá bán (${((topVal / total) * 100).toFixed(1)}%).`);
      break;
    }

    const eliminated = partyMap[lowId];
    active.delete(lowId);
    rounds.push(`Loại ${eliminated?.name ?? lowId} (${lowVal.toFixed(1)}%), chuyển phiếu sang lựa chọn kế cận.`);

    // Chuyển phiếu theo khoảng cách hệ tư tưởng (đảng ôn hòa nhận tỷ lệ cao hơn)
    const remainingIds = [...active.keys()];
    const transferWeights = remainingIds.map((id) => {
      const dist = ideologyDistance(eliminated.ideology, partyMap[id].ideology);
      return { id, w: 1 / (0.6 + dist) };
    });
    const weightSum = transferWeights.reduce((acc, item) => acc + item.w, 0);
    for (const item of transferWeights) {
      const prev = active.get(item.id) ?? 0;
      active.set(item.id, prev + lowVal * (item.w / weightSum));
    }
  }

  const finalWeights: Record<string, number> = {};
  for (const p of input.parties) {
    const rcvScore = active.get(p.id) ?? 0;
    const base = input.voteShares[p.id] ?? 0;
    finalWeights[p.id] = rcvScore * 0.7 + base * 0.3;
  }

  const seats = allocateByLargestRemainder(
    finalWeights,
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
    summary: 'Bầu cử Xếp hạng (RCV): Chuyển phiếu qua từng vòng loại, ưu thế nghiêng về phe ôn hòa.',
    nextRngState: input.rngState,
  };
}
