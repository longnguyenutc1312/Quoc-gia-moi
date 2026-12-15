import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { createDecisionFallout, generateCabinetDebate, implementCabinetDebate } from './cabinetDebate';
import type { EventCard } from '@/types';

function makeState() {
  return createInitialState({ ...NATION_PRESETS[0].setup, seed: 619 });
}

const card: EventCard = {
  id: 'qa_cabinet_debate', deck: 'dilemma', title: 'Tranh luận về ngân sách', dossierPrefix: 'QA',
  body: 'Hai phương án có hệ quả phân phối khác nhau.', conditions: [], weight: 1, cooldown: 0, once: false,
  options: [{ id: 'invest', label: 'Đầu tư có mục tiêu', tag: 'lawful', description: 'Ưu tiên năng lực dài hạn.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' }],
};

describe('events/cabinetDebate', () => {
  it('tạo tranh luận giữa hai bộ trưởng đối lập ngay cả khi không có cố vấn', () => {
    const state = makeState();
    if (state.advisor) state.advisor.activeAdvisorId = '';
    const debate = generateCabinetDebate(state, card);
    expect(debate).not.toBeNull();
    expect(debate?.sides).toHaveLength(2);
    expect(debate?.sides[0].minister.ideology).not.toBe(debate?.sides[1].minister.ideology);
    expect(debate?.advisorName).toBeUndefined();
    expect(debate?.advisorTier).toBeUndefined();
    expect(debate?.actions).toEqual(['implement', 'compromise']);
  });

  it('trả null khi không có đủ bộ trưởng với quan điểm khác nhau', () => {
    const state = makeState();
    const ministers = Object.values(state.cabinet?.ministers ?? {});
    expect(ministers.length).toBeGreaterThan(0);
    for (const minister of ministers) minister.ideology = ministers[0].ideology;
    expect(generateCabinetDebate(state, card)).toBeNull();
  });

  it('thỏa hiệp giảm phân cực, giảm hiệu suất và tạo dư âm có chip', () => {
    const state = makeState();
    const beforePolarization = state.macro.polarization;
    const beforeEfficiency = state.bureaucracy.efficiency;
    const result = implementCabinetDebate(state, card, 'invest', 'compromise');
    expect(result.state.macro.polarization).toBe(beforePolarization - 2);
    expect(result.state.bureaucracy.efficiency).toBe(beforeEfficiency - 1);
    expect(result.fallout.narrative).toContain('thỏa hiệp');
    expect(result.fallout.chips.map((chip) => chip.label)).toContain('Đồng thuận Nội các');
  });

  it('tóm tắt biến động trực tiếp của phương án đã giải quyết', () => {
    const before = makeState();
    const after = structuredClone(before);
    after.macro.approval += 4;
    after.macro.corruption -= 2;
    const fallout = createDecisionFallout(before, after, card, 'invest');
    expect(fallout.chips).toEqual(expect.arrayContaining([
      expect.objectContaining({ label: 'Lòng dân', value: '+4', tone: 'positive' }),
      expect.objectContaining({ label: 'Tham nhũng', value: '-2', tone: 'positive' }),
    ]));
  });
});
