import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  const memory = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: (key: string) => {
      memory.delete(key);
    },
    clear: () => {
      memory.clear();
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });
});

import { ADVISOR_POOL } from '@/data/advisors';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';
import { TitleScreen } from '@/components/screens/TitleScreen';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Tinh chỉnh UX & từ ngữ v3', () => {
  it('TitleScreen hiển thị Bách khoa Pháp lý và không còn chữ Codex', () => {
    const html = renderToStaticMarkup(<TitleScreen />);
    expect(html).toContain('Bách khoa Pháp lý');
    expect(html).toContain('mục Bách khoa');
    expect(html).not.toContain('Codex');
  });

  it('FactionsPanel hiển thị Ủng hộ và Ảnh hưởng kèm tooltip, không còn chữ Lực', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 401 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { FactionsPanel } = await import('@/components/right/FactionsPanel');
    const html = renderToStaticMarkup(<FactionsPanel />);
    expect(html).toContain('Ủng hộ ');
    expect(html).toContain('Ảnh hưởng ');
    expect(html).toContain('tung đòn trừng phạt');
    expect(html).not.toContain('• Lực ');
  });

  it('ParliamentChart gắn thuộc tính title cho tên đảng để xem đầy đủ khi hover', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 402 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { ParliamentChart } = await import('@/components/right/ParliamentChart');
    const html = renderToStaticMarkup(<ParliamentChart />).replace(/&amp;/g, '&');
    for (const party of game.legislature.parliament.parties) {
      expect(html).toContain(`title="${party.name}"`);
    }
  });

  it('BriefingReport làm nổi bật khối Tham mưu từ Cố vấn và hiện cảnh báo Khẩn cấp', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 403 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { BriefingReport } = await import('./BriefingReport');
    const baseHtml = renderToStaticMarkup(<BriefingReport />);
    expect(baseHtml).toContain('Tham mưu từ Cố vấn');
    expect(baseHtml).toContain('Mở Phòng Cố vấn');
    expect(baseHtml).toContain('border-l-4');

    const firstAdvisor = ADVISOR_POOL[0];
    game.advisor = {
      activeAdvisorId: firstAdvisor.id,
      shadowInfluence: 0,
      hiredTurn: 1,
      tenureTurns: 0,
    };
    game.resources.treasury = 5;

    const criticalHtml = renderToStaticMarkup(<BriefingReport />);
    expect(criticalHtml).toContain(firstAdvisor.name);
    expect(criticalHtml).toContain(`Cấp ${firstAdvisor.tier}`);
    expect(criticalHtml).toContain('Khẩn cấp');
    expect(criticalHtml).toContain('border-l-rose-600');
  });

  it('QuarterlyBriefingDialog hiển thị đầy đủ 3 khối và nút Bắt đầu điều hành Quý mới', async () => {
    vi.resetModules();
    vi.doUnmock('@/store/useGameStore');
    const { useGameStore } = await import('@/store/useGameStore');
    const { useUiStore } = await import('@/store/useUiStore');
    const { QuarterlyBriefingDialog } = await import('./QuarterlyBriefingDialog');

    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 404, randomizeWorld: false });
    useUiStore.getState().openQuarterlyBriefing({
      turn: 2,
      quarterLabel: 'Quý 2, Năm 1',
      deltas: [
        { key: 'population', label: 'Lòng dân', valueText: '52.0', delta: 2, deltaText: '+2.0' },
        { key: 'ruleOfLaw', label: 'Pháp quyền', valueText: '50.0', delta: 0, deltaText: '0.0' },
        { key: 'territory', label: 'Lãnh thổ', valueText: '50.0', delta: 0, deltaText: '0.0' },
        { key: 'diplomacy', label: 'Quốc tế', valueText: '51.5', delta: 1.5, deltaText: '+1.5' },
        { key: 'stability', label: 'Ổn định', valueText: '58.0', delta: -1, deltaText: '-1.0' },
        { key: 'treasury', label: 'Ngân sách', valueText: '120 tỷ', delta: 10, deltaText: '+10 tỷ' },
      ],
      activatedPolicies: ['Cải cách Thuế quan'],
      completedInfra: ['Tuyến Cao tốc Xuyên quốc gia'],
      drawnEvents: ['Diễn đàn Đầu tư Quốc tế'],
    });

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(<QuarterlyBriefingDialog />);
      });
      const text = document.body.textContent ?? '';
      expect(text).toContain('Báo cáo Đầu Quý — Quý 2, Năm 1');
      expect(text).toContain('Cải cách Thuế quan');
      expect(text).toContain('Tuyến Cao tốc Xuyên quốc gia');
      expect(text).toContain('Diễn đàn Đầu tư Quốc tế');
      expect(text).toContain('Bắt đầu điều hành Quý mới');
      expect(text).toContain('Tự động hiện báo cáo đầu mỗi Quý');
    } finally {
      useUiStore.getState().closeQuarterlyBriefing();
      await act(async () => root.unmount());
      host.remove();
    }
  });
});
