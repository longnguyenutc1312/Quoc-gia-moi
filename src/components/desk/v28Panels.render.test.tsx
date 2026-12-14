import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';

function mockStores(game: ReturnType<typeof createInitialState>) {
  const actions = new Proxy({}, { get: () => vi.fn(() => ({ ok: true })) });
  vi.doMock('@/store/useGameStore', () => ({
    useGameStore: (selector: (state: Record<string, unknown>) => unknown) => selector({ game, ...actions }),
  }));
  vi.doMock('@/store/useUiStore', () => ({
    useUiStore: (selector: (state: Record<string, unknown>) => unknown) => selector({ soundEnabled: false, triggerStamp: vi.fn() }),
  }));
  vi.doMock('@/hooks/usePreviewImpact', () => ({
    usePreviewImpact: () => ({ budgetSummary: {
      taxResult: {
        totalRevenue: 10,
        revenue: { corporate: 2, income: 3, vat: 4, property: 1 },
        capitalFlight: false,
        lafferLoss: 0,
        socialContractPenalty: false,
      },
      totalRevenue: 10,
    } }),
  }));
}

describe('v2.8 desk panels server rendering', () => {
  it('TaxPanel renders shadow economy warning and global minimum tax options', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2801 });
    game.economy.shadowEconomy = 61;
    mockStores(game);
    const { TaxPanel } = await import('./TaxPanel');
    const html = renderToStaticMarkup(<TaxPanel />);

    expect(html).toContain('Kinh tế ngầm');
    expect(html).toContain('Cao — Đang xói mòn thu thuế');
    expect(html).toContain('Cảnh báo kinh tế ngầm cao');
    expect(html).not.toContain('Điều chỉnh tỷ trọng kinh tế ngầm');
    expect(html).toContain('Chưa áp dụng');
    expect(html).toContain('Thu tối thiểu nội địa (15%)');
    expect(html).toContain('Thu 15% + Ưu đãi R&amp;D thực chất');
    expect(html).not.toContain('SbS/QTI/QRTC');
    expect(html).toContain('text-emerald-600 dark:text-emerald-400');
  });

  it('CabinetPanel renders state capture gauge and governance controls', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2802 });
    mockStores(game);
    const { CabinetPanel } = await import('./CabinetPanel');
    const html = renderToStaticMarkup(<CabinetPanel />);

    expect(html).toContain('Mức độ Thâu tóm Nhà nước');
    expect(html).toContain('An toàn');
    expect(html).not.toContain('role="slider"');
    expect(html).not.toContain('Điều chỉnh mức độ chiếm đoạt nhà nước');
    expect(html).toContain('Mô hình chống tham nhũng');
    expect(html).toContain('Cơ quan Chống tham nhũng Độc lập');
    expect(html).toContain('Lương công chức cạnh tranh');
  });
});
