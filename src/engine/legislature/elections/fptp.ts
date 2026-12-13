import { nextFloat } from '@/engine/core/rng';
import {
  allocateByLargestRemainder,
  findPopularVoteWinner,
  findSeatWinner,
  type ElectionInput,
  type ElectionResult,
} from './types';

/**
 * Bầu cử Đa số (FPTP - First-Past-the-Post):
 * Áp dụng hiệu ứng khuếch đại ghế theo Định luật Duverger (cube-like weighting).
 * Hỗ trợ Gerrymandering (vẽ lại bản đồ bầu cử) cộng lợi thế chuyển hóa ghế cho đảng cầm quyền,
 * đồng thời phát hiện tình huống "Thắng ghế nhưng thua tổng phiếu phổ thông".
 */
export function runFptpElection(input: ElectionInput): ElectionResult {
  let rng = input.rngState;
  const partyIds = input.parties.map((p) => p.id);
  const weights: Record<string, number> = {};

  for (const p of input.parties) {
    const share = Math.max(0.5, input.voteShares[p.id] ?? 0);
    const { value, nextState } = nextFloat(rng);
    rng = nextState;

    // Cube-like amplification: đảng lớn hưởng lợi vượt trội tại các đơn vị bầu cử 1 đại diện
    let districtWeight = Math.pow(share / 100, 2.6) * (0.94 + value * 0.12);
    if (input.gerrymandering && p.isPlayer) {
      districtWeight *= 1.32;
    }
    weights[p.id] = districtWeight;
  }

  const seats = allocateByLargestRemainder(weights, input.totalSeats, partyIds);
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
      ? 'Bầu cử FPTP: Thắng đa số ghế dù thua tổng phiếu phổ thông — nguy cơ tranh cãi chính danh.'
      : 'Bầu cử FPTP: Hệ thống đa số tạo thế lưỡng cực rõ rệt trong Quốc hội.',
    nextRngState: rng,
  };
}
