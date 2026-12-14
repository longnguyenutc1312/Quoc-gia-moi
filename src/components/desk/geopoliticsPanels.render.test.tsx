import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';

function mockStore(game: ReturnType<typeof createInitialState>) {
  const actions = new Proxy({}, { get: () => vi.fn(() => ({ ok: true })) });
  vi.doMock('@/store/useGameStore', () => ({
    useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
      selector({ game, ...actions }),
  }));
}

describe('v2.6 geopolitics panels server rendering', () => {
  it('DiplomacyPanel renders without runtime errors', async () => {
    vi.resetModules();
    mockStore(createInitialState({ ...NATION_PRESETS[0].setup, seed: 2601 }));
    const { DiplomacyPanel } = await import('./DiplomacyPanel');
    const html = renderToStaticMarkup(<DiplomacyPanel />);
    expect(html).toContain('Vị thế Pháp lý');
  });

  it('SecurityPanel renders without runtime errors', async () => {
    vi.resetModules();
    mockStore(createInitialState({ ...NATION_PRESETS[0].setup, seed: 2602 }));
    const { SecurityPanel } = await import('./SecurityPanel');
    const html = renderToStaticMarkup(<SecurityPanel />);
    expect(html).toContain('Quân đội');
  });
});
