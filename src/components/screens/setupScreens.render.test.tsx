import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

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
  if (!('ResizeObserver' in globalThis)) {
    Object.defineProperty(globalThis, 'ResizeObserver', {
      value: class ResizeObserver {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
      configurable: true,
      writable: true,
    });
  }
});

import { TitleScreen } from './TitleScreen';
import { SetupWizard } from '@/components/setup/SetupWizard';
import { ASYMMETRIC_SCENARIOS, FOREIGN_DOCTRINES, NATION_PRESETS } from '@/data';
import { MacroHub } from '@/components/desk/MacroHub';
import { TopBar } from '@/components/layout/TopBar';
import { DiplomacyPanel } from '@/components/desk/DiplomacyPanel';
import { TaxPanel } from '@/components/desk/TaxPanel';
import { BudgetPanel } from '@/components/desk/BudgetPanel';
import { RegimeTransitionPanel } from '@/components/desk/RegimeTransitionPanel';
import { useGameStore } from '@/store/useGameStore';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('render màn hình khởi tạo quốc gia trên server', () => {
  it('render TitleScreen không phát sinh lỗi runtime', () => {
    const html = renderToStaticMarkup(<TitleScreen />);
    expect(html).toContain('QUỐC THƯ');
    expect(html).toContain('Kiến tạo Quốc gia mới');
    expect(html).toContain('Phiên bản v3.0');
    expect(html).toContain('mục Bách khoa');
  });

  it('render đầu mối MacroHub, TopBar và ngoại giao: giữ thuật ngữ chuẩn, không có lặp nhãn takeaways', async () => {
    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 211, randomizeWorld: false });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(<><MacroHub /><TopBar /><DiplomacyPanel /><TaxPanel /><BudgetPanel /></>);
      });
      const html = host.innerHTML;
      expect(html).toContain('Vốn Chính trị (PC)');
      expect(html).toContain('whitespace-nowrap shrink-0');
      expect(html).not.toContain('Thuế siêu LN');
      expect(html).not.toContain('↑ Tăng: E:');
      expect(html).toContain('Công nghiệp &amp; Công nghệ');
      expect(html).toContain('Tài nguyên &amp; Khí hậu');
      expect(html).toContain('Kéo tăng (+):');
      expect(html).toContain('Kéo giảm (-):');
      expect(host.textContent).toContain('Học thuyết Đối ngoại Hiện hành');
      expect(host.textContent).toContain('Kích hoạt Kỹ năng Đặc thù');
      const buttons=[...host.querySelectorAll('button')].map((button)=>button.textContent ?? '').join(' ');
      expect(buttons).not.toMatch(/Activate|Switch|Doctrine|Panda|Wolf/i);
      const takeawayLabels = html.match(/Nhận định nhanh:/g) ?? [];
      expect(takeawayLabels.length).toBe(2);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('render MacroHub tab Tài nguyên hiển thị Quỹ Tài sản Quốc gia', async () => {
    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 312, randomizeWorld: false });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<MacroHub initialSubTab="resources" />));
      expect(host.textContent).toContain('Quỹ Tài sản Quốc gia');
      expect(host.textContent).toContain('Thành lập quỹ (-8 Vốn Chính trị)');
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('render RegimeTransitionPanel không lỗi runtime và hiển thị điều kiện chuyển hóa', async () => {
    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 331, randomizeWorld: false });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => root.render(<RegimeTransitionPanel />));
    const html = host.innerHTML;
    expect(html).toContain('Chuyển hóa Thể chế giữa nhiệm kỳ');
    expect(html).toContain('Xói mòn Dân chủ');
    expect(html).toContain('Chuyển giao Dân chủ hóa');
    expect(html).toContain('đa số ghế');
    await act(async () => root.unmount());
    host.remove();
  });

  it('render SetupWizard và các dữ liệu preset đầy đủ không phát sinh lỗi', () => {
    expect(NATION_PRESETS).toHaveLength(4);
    expect(ASYMMETRIC_SCENARIOS).toHaveLength(4);

    const html = renderToStaticMarkup(<SetupWizard initialPresetTab="standard" />);
    for (const preset of NATION_PRESETS) expect(html).toContain(preset.name);
    expect(html).toContain('Kịch bản Chuẩn (4)');
    expect(html).toContain('Ngẫu nhiên');
    expect(html).not.toContain('<select');

    const decodeHtml = (s: string) => s.replace(/&amp;/g, '&');

    const step3Html = decodeHtml(renderToStaticMarkup(<SetupWizard initialStep={2} />));
    expect(step3Html).not.toContain('<select');
    expect(step3Html).toContain('Đường lối Đối ngoại Khởi đầu');
    expect(step3Html).toContain('Định hình cách quốc gia ứng xử với các cường quốc');
    for (const doctrine of FOREIGN_DOCTRINES) {
      expect(step3Html).toContain(doctrine.name);
      expect(step3Html).toContain(`+ ${doctrine.advantages}`);
      expect(step3Html).toContain(`- ${doctrine.constraints}`);
      expect(step3Html).toContain(doctrine.skill);
    }

    const step7Html = decodeHtml(renderToStaticMarkup(<SetupWizard initialStep={6} />));
    expect(step7Html).toContain('Đường lối Đối ngoại Khởi đầu');
    expect(step7Html).toContain(FOREIGN_DOCTRINES[0].name);
    expect(step7Html).toContain(`+ ${FOREIGN_DOCTRINES[0].advantages}`);
    expect(step7Html).toContain(`- ${FOREIGN_DOCTRINES[0].constraints}`);
  });

  it('render tab kịch bản bất đối xứng với đầy đủ bốn thử thách', () => {
    const html = renderToStaticMarkup(<SetupWizard initialPresetTab="asymmetric" />);
    for (const scenario of ASYMMETRIC_SCENARIOS) expect(html).toContain(scenario.name);
    expect(html).toContain('Thử thách Bất đối xứng (4)');
    expect(html).toContain('Tùy chỉnh');
    expect(html).toContain('Vào ngay');
  });

  it('có thể chuyển tab và kích hoạt ngẫu nhiên, tùy chỉnh, vào ngay ở phía trình duyệt', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<SetupWizard />));
      await act(async () => {
        host.querySelector<HTMLButtonElement>('[role="tab"][data-state="inactive"]')?.click();
      });
      expect(host.textContent).toContain(ASYMMETRIC_SCENARIOS[0].name);

      const randomButton = Array.from(host.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Ngẫu nhiên'),
      );
      expect(randomButton).toBeTruthy();
      await act(async () => randomButton?.click());

      const customize = Array.from(host.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Tùy chỉnh'),
      );
      expect(customize).toBeTruthy();
      await act(async () => customize?.click());
      expect(host.textContent).toContain('Dự thảo Hiến pháp');

      const launch = Array.from(host.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Vào ngay'),
      );
      expect(launch).toBeTruthy();
      await act(async () => launch?.click());
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });
});
