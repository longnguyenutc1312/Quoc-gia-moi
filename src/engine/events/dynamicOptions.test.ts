import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { getContextualEventOptions } from './dynamicOptions';
import type { EventCard } from '@/types';

function makeState() {
  const preset = NATION_PRESETS[0];
  return createInitialState({ ...preset.setup, seed: 451 });
}

function card(overrides: Partial<EventCard> = {}): EventCard {
  return {
    id: 'qa_contextual_event',
    deck: 'dilemma',
    title: 'Hồ sơ kiểm chứng thể chế',
    dossierPrefix: 'QA',
    body: 'Cần xử lý một hồ sơ hành chính đang gây tranh luận.',
    conditions: [], weight: 1, cooldown: 0, once: false,
    options: [{ id: 'lawful', label: 'Công khai hồ sơ', tag: 'lawful', description: 'Công khai có kiểm chứng.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' }],
    ...overrides,
  };
}

describe('events/dynamicOptions', () => {
  it('thêm lựa chọn điều tra thể chế và trì hoãn có khóa theo điều kiện', () => {
    const state = makeState();
    state.resources.politicalCapital = 0;
    if (state.cabinet) state.cabinet.ministers = {} as typeof state.cabinet.ministers;
    state.core.ruleOfLaw = 30;
    state.bureaucracy.antiCorruptionModel = 'topDown';
    const options = getContextualEventOptions(state, card({ options: [
      { id: 'lawful', label: 'Công khai hồ sơ', tag: 'lawful', description: 'Công khai có kiểm chứng.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
      { id: 'pragmatic', label: 'Lựa chọn hai', tag: 'pragmatic', description: 'Phương án hai.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
      { id: 'hardline', label: 'Lựa chọn ba', tag: 'hardline', description: 'Phương án ba.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
    ] }));
    const inquiry = options.find((option) => option.decision === 'independentInvestigation');
    expect(inquiry).toBeDefined();
    expect(inquiry?.source).toBe('institutional');
    expect(inquiry?.unlocked).toBe(false);
    expect(inquiry?.lockReason).toMatch(/Pháp quyền|Chống tham nhũng/);
    const delay = options.find((option) => option.action === 'delay');
    expect(delay?.unlocked).toBe(false);
    expect(delay?.lockReason).toContain('3 Vốn CT');
  });

  it('đại diện các lựa chọn thể chế theo lĩnh vực và học thuyết', () => {
    const state = makeState();
    const securityCard = card({ deck: 'conflictMemo', title: 'Báo cáo tình báo an ninh biên giới' });
    const intelligence = getContextualEventOptions(state, securityCard).find((option) => option.decision === 'intelligenceReview');
    expect(intelligence).toBeDefined();
    expect(intelligence?.label).toContain('tình báo');

    const foreignCard = card({ deck: 'diplomacy', title: 'Đàm phán ngoại giao' });
    if (state.cabinet) state.cabinet.ministers = {} as typeof state.cabinet.ministers;
    foreignCard.options.push({ id: 'second', label: 'Phương án phụ', tag: 'pragmatic', description: 'Mô tả.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' });
    const doctrine = getContextualEventOptions(state, foreignCard).find((option) => option.decision === 'doctrineBargaining');
    expect(doctrine).toBeDefined();
    expect(doctrine?.unlocked).toBe(false);
    state.diplomacy.doctrine = 'bamboo';
    expect(getContextualEventOptions(state, foreignCard).find((option) => option.decision === 'doctrineBargaining')?.unlocked).toBe(true);

    const economicCard = card({ deck: 'aiDigitalEra', title: 'Đầu tư công nghệ lõi' });
    economicCard.options.push({ id: 'second', label: 'Phương án phụ', tag: 'pragmatic', description: 'Mô tả.', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' });
    if (state.industrial) state.industrial.coreTech = 40;
    const economic = getContextualEventOptions(state, economicCard);
    expect(economic.some((option) => option.decision === 'sovereignWealthFund')).toBe(true);
    expect(economic.some((option) => option.decision === 'unicornSupport')).toBe(true);
  });

  it('trả đủ ứng viên lựa chọn, bao gồm thể chế và trì hoãn; UI tự giới hạn số hiển thị', () => {
    const state = makeState();
    state.resources.politicalCapital = 20;
    if (state.cabinet) state.cabinet.ministers = {} as typeof state.cabinet.ministers;
    const options = getContextualEventOptions(state, card());
    expect(options.length).toBeGreaterThan(2);
    expect(options.some((option) => option.source === 'institutional')).toBe(true);
    expect(options.some((option) => option.source === 'delay')).toBe(true);
  });

  it('đưa lựa chọn trì hoãn vào danh sách khi còn chỗ và khóa sau lần dùng đầu tiên', () => {
    const state = makeState();
    state.resources.politicalCapital = 20;
    if (state.cabinet) state.cabinet.ministers = {} as typeof state.cabinet.ministers;
    state.core.ruleOfLaw = 30;
    state.bureaucracy.antiCorruptionModel = 'topDown';
    const cardWithThreeBaseOptions = card({ options: [
      { id: 'a', label: 'A', tag: 'lawful', description: 'A', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
      { id: 'b', label: 'B', tag: 'pragmatic', description: 'B', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
      { id: 'c', label: 'C', tag: 'hardline', description: 'C', effects: [], stamp: 'ĐÃ PHÊ DUYỆT' },
    ] });
    const delay = getContextualEventOptions(state, cardWithThreeBaseOptions).find((option) => option.action === 'delay');
    expect(delay?.unlocked).toBe(true);
    state.events.flags['contextualDelayUsed:qa_contextual_event'] = true;
    const usedDelay = getContextualEventOptions(state, cardWithThreeBaseOptions).find((option) => option.action === 'delay');
    expect(usedDelay?.unlocked).toBe(false);
    expect(usedDelay?.lockReason).toContain('đã được trì hoãn');
  });
});
