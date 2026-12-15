import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NATION_PRESETS } from '@/data';
import { createInitialState } from '@/engine/setup/createInitialState';
import { NationDioramaCanvas } from '@/components/pixel/NationDioramaCanvas';
import { PixelBadgeCanvas } from '@/components/pixel/PixelBadgeCanvas';
import { LegacyScreen } from '@/components/screens/LegacyScreen';
import { HallOfFameDialog } from '@/components/screens/HallOfFameDialog';
import { useUiStore } from '@/store/useUiStore';

describe('pixelArt — SSR / renderToStaticMarkup smoke tests', () => {
  it('render NationDioramaCanvas và PixelBadgeCanvas không lỗi runtime', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 901 });
    state.core.diplomacy = 72;
    state.diplomacy.recognitionLevel = 'deJure';

    const dioramaHtml = renderToStaticMarkup(
      <NationDioramaCanvas game={state} showExportActions />,
    );
    expect(dioramaHtml).toContain('Toàn cảnh Quốc gia:');
    expect(dioramaHtml).toContain('width="360"');
    expect(dioramaHtml).toContain('height="120"');
    expect(dioramaHtml).toContain('aspect-[3/1]');
    expect(dioramaHtml).toContain('Cường quốc Khu vực');
    expect(dioramaHtml).toContain('Đối tác Chiến lược');
    expect(dioramaHtml).toContain('image-rendering:pixelated');
    expect(dioramaHtml).toContain('Tải Bưu thiếp Di sản (.PNG)');
    expect(dioramaHtml).toContain('Xuất Video Kỷ niệm (.WebM)');

    const badgeHtml = renderToStaticMarkup(
      <PixelBadgeCanvas badgeId="rule_of_law_architect" size={36} unlocked />,
    );
    expect(badgeHtml).toContain('image-rendering:pixelated');
    expect(badgeHtml).toContain('width="16"');
    expect(badgeHtml).toContain('height="16"');
  });

  it('render LegacyScreen và HallOfFameDialog tích hợp Pixel Art không lỗi runtime', () => {
    const state = createInitialState({ ...NATION_PRESETS[0].setup, seed: 902 });
    state.industrial = {
      fdiStock: 100,
      unicorns: 2,
      coreTech: 80,
      siliconShieldActive: true,
      techTransfer: 1,
      antitrust: 0.3,
    };

    const legacyHtml = renderToStaticMarkup(<LegacyScreen game={state} />);
    expect(legacyHtml).toContain('Danh hiệu Sử học:');
    expect(legacyHtml).toContain('Tải Bưu thiếp Di sản (.PNG)');
    expect(legacyHtml).toContain('Lá chắn Silicon');

    useUiStore.setState({ hallOfFameOpen: false });
    const hofHtml = renderToStaticMarkup(<HallOfFameDialog />);
    expect(typeof hofHtml).toBe('string');
  });
});
