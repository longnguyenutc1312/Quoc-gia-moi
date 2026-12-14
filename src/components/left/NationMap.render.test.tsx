import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NATION_PRESETS } from '@/data/presets';
import { createInitialState } from '@/engine/setup/createInitialState';

describe('NationMap server rendering', () => {
  it('đặt lớp EEZ trước các vùng đất liền, nhãn EEZ ở lớp trên cùng và nhãn vùng dùng chữ trắng viền tối', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 2026 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    vi.doMock('@/store/useUiStore', () => ({
      useUiStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({
          selectedRegionId: 'capitalRegion',
          setSelectedRegionId: vi.fn(),
        }),
    }));

    const { NationMap } = await import('./NationMap');
    const html = renderToStaticMarkup(<NationMap />);

    const eezIndex = html.indexOf('data-layer="eez"');
    const firstRegionIndex = html.indexOf('data-region-id="');
    const lastRegionIndex = html.lastIndexOf('data-region-id="');
    const eezLabelIndex = html.indexOf(`EEZ (${game.territory.waters}%)`);

    expect(eezIndex).toBeGreaterThan(-1);
    expect(firstRegionIndex).toBeGreaterThan(-1);
    expect(eezIndex).toBeLessThan(firstRegionIndex);
    expect(eezLabelIndex).toBeGreaterThan(lastRegionIndex);

    // Kiểm tra nhãn 6 vùng: luôn chữ trắng với viền tối, không dùng stroke trắng hoặc nền background
    const labelMatches = Array.from(html.matchAll(/<text[^>]*data-region-label="[^"]+"[^>]*>/g));
    expect(labelMatches).toHaveLength(6);
    for (const [tag] of labelMatches) {
      expect(tag).toContain('fill="#ffffff"');
      expect(tag).toContain('stroke="rgba(15, 23, 42, 0.92)"');
      expect(tag).not.toMatch(/stroke="(?:white|#fff(?:fff)?|#f8fafc|hsl\(var\(--background\)\))"/i);
    }
  }, 15000);
});
