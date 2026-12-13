import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import {
  runElectoralCollegeElection,
  runFptpElection,
  runMmpElection,
  runPrElection,
  runRcvElection,
  runTwoRoundElection,
} from '@/engine/legislature/elections';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('legislature/elections — 6 hệ thống bầu cử', () => {
  const baseParties = [
    {
      id: 'p1',
      name: 'Đảng Cải cách',
      color: '#1e40af',
      ideology: 'center' as const,
      seats: 40,
      voteShare: 40,
      inGovernment: true,
      isPlayer: true,
      loyalty: 80,
    },
    {
      id: 'p2',
      name: 'Đảng Bảo thủ',
      color: '#b91c1c',
      ideology: 'centerRight' as const,
      seats: 35,
      voteShare: 35,
      inGovernment: false,
      isPlayer: false,
      loyalty: 40,
    },
    {
      id: 'p3',
      name: 'Đảng Lao động',
      color: '#0f766e',
      ideology: 'centerLeft' as const,
      seats: 15,
      voteShare: 15,
      inGovernment: false,
      isPlayer: false,
      loyalty: 50,
    },
    {
      id: 'p4',
      name: 'Đảng Siêu nhỏ',
      color: '#7c3aed',
      ideology: 'regional' as const,
      seats: 10,
      voteShare: 10,
      inGovernment: false,
      isPlayer: false,
      loyalty: 50,
    },
  ];

  it('PR (D\'Hondt): loại đảng dưới ngưỡng 5% và phát hiện Kingmaker khi không ai quá bán', () => {
    const res = runPrElection({
      parties: baseParties,
      voteShares: { p1: 42, p2: 39, p3: 15, p4: 4 },
      totalSeats: 100,
      rngState: 123,
    });

    expect(res.seats.p4).toBe(0); // Dưới 5% bị loại
    expect(res.seats.p1 + res.seats.p2 + res.seats.p3).toBe(100);
    expect(res.seats.p1).toBeLessThan(51);
    expect(res.kingmakerPartyId).toBe('p3');
  });

  it('FPTP: hỗ trợ Gerrymandering tăng ghế đảng cầm quyền và phát hiện thắng ghế thua phiếu', () => {
    const normal = runFptpElection({
      parties: baseParties.slice(0, 3),
      voteShares: { p1: 41, p2: 43, p3: 16 },
      totalSeats: 100,
      rngState: 99,
      gerrymandering: false,
    });
    const gerry = runFptpElection({
      parties: baseParties.slice(0, 3),
      voteShares: { p1: 41, p2: 43, p3: 16 },
      totalSeats: 100,
      rngState: 99,
      gerrymandering: true,
    });

    expect(gerry.seats.p1).toBeGreaterThan(normal.seats.p1);
    expect(gerry.popularVoteWinnerId).toBe('p2');
    expect(gerry.seatWinnerId).toBe('p1');
    expect(gerry.wonSeatsLostPopularVote).toBe(true);
  });

  it('Two-Round: tổ chức Vòng 2 khi không đảng nào vượt 50%', () => {
    const res = runTwoRoundElection({
      parties: baseParties,
      voteShares: { p1: 36, p2: 34, p3: 20, p4: 10 },
      totalSeats: 100,
      rngState: 42,
    });

    expect(res.rounds?.length).toBe(2);
    expect(res.seats.p1 + res.seats.p2 + res.seats.p3 + res.seats.p4).toBe(100);
  });

  it('RCV: loại dần đảng thấp phiếu và chuyển phiếu cho phe ôn hòa', () => {
    const res = runRcvElection({
      parties: baseParties,
      voteShares: { p1: 35, p2: 33, p3: 22, p4: 10 },
      totalSeats: 100,
      rngState: 42,
    });

    expect((res.rounds ?? []).length).toBeGreaterThanOrEqual(1);
    expect(res.seats.p1 + res.seats.p2 + res.seats.p3 + res.seats.p4).toBe(100);
  });

  it('MMP: tổng ghế khớp 100 và cân bằng đại diện khu vực + tỷ lệ', () => {
    const res = runMmpElection({
      parties: baseParties,
      voteShares: { p1: 40, p2: 35, p3: 16, p4: 9 },
      totalSeats: 100,
      rngState: 55,
    });

    const sum = Object.values(res.seats).reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
    expect(res.seats.p4).toBeGreaterThan(0);
  });

  it('Electoral College: phân bổ đại cử tri theo 6 vùng lãnh thổ', () => {
    const state = createInitialState({
      ...NATION_PRESETS[0].setup,
      electoralSystem: 'electoralCollege',
      seed: 101,
    });

    const res = runElectoralCollegeElection({
      parties: state.legislature.parliament.parties,
      voteShares: { playerParty: 48, oppositionMain: 42, oppositionSocial: 10 },
      totalSeats: 100,
      rngState: state.rngState,
      regions: state.regions,
    });

    const sum = Object.values(res.seats).reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
  });
});
