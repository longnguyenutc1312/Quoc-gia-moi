import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('MacroHub v2.7 server rendering', () => {
  it('renders Demography tab with affordability, PAYG and policy selectors', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2701 });
    game.demographics = {
      ...game.demographics!,
      housingMultiple: 5.2,
      pensionBalance: -2.5,
    };
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { MacroHub } = await import('./MacroHub');
    const html = renderToStaticMarkup(<MacroHub initialSubTab="demographics" />);

    expect(html).toContain('Median Multiple');
    expect(html).toContain('Demographia');
    expect(html).toContain('5.2×');
    expect(html).toContain('Thâm hụt');
    expect(html).toContain('Quy hoạch kiểu Tokyo');
    expect(html).toContain('Bắc Âu');
  }, 15000);
});
