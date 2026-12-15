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

    expect(html).toContain('Chỉ số Giá nhà / Thu nhập');
    expect(html).toContain('Quỹ Hưu trí Hiện hành');
    expect(html).toContain('5.2×');
    expect(html).toContain('Thâm hụt');
    expect(html).toContain('Quy hoạch kiểu Tokyo');
    expect(html).toContain('Mô hình Phúc lợi Toàn dân');
  }, 15000);

  it('renders v3.0 industrial AI choices and tradeoffs', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3001 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { MacroHub } = await import('./MacroHub');
    const html = renderToStaticMarkup(<MacroHub initialSubTab="industrial" />);

    expect(html).toContain('Quản trị trí tuệ nhân tạo');
    expect(html).toContain('Chuẩn kiểm soát Dữ liệu Nghiêm ngặt');
    expect(html).toContain('Đào tạo lại');
    expect(html).toContain('Thuế robot');
    expect(html).toContain('chi phí tuân thủ lớn');
    expect(html).toContain('ngân sách thường xuyên lớn');
  }, 15000);

  it('renders v3.0 digital currency choices with privacy and stability tradeoffs', async () => {
    vi.resetModules();
    const game = createInitialState({ ...NATION_PRESETS[0].setup, seed: 3002 });
    const actions = new Proxy({}, { get: () => vi.fn() });
    vi.doMock('@/store/useGameStore', () => ({
      useGameStore: (selector: (state: Record<string, unknown>) => unknown) =>
        selector({ game, ...actions }),
    }));
    const { MacroHub } = await import('./MacroHub');
    const html = renderToStaticMarkup(<MacroHub initialSubTab="macro" />);

    expect(html).toContain('Tiền tệ số &amp; hạ tầng thanh toán');
    expect(html).toContain('Tiền kỹ thuật số Quốc gia (giới hạn)');
    expect(html).toContain('Tiền kỹ thuật số Quốc gia (giám sát)');
    expect(html).toContain('Thân thiện tiền mã hóa');
    expect(html).toContain('rút tiền khỏi ngân hàng');
    expect(html).toContain('xâm phạm riêng tư');
  }, 15000);
});
