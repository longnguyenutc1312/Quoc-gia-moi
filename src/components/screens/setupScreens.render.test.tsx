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
import { ChangelogDialog } from './ChangelogDialog';
import { SetupWizard } from '@/components/setup/SetupWizard';
import { ASYMMETRIC_SCENARIOS, FOREIGN_DOCTRINES, LEGAL_SYSTEM_MAP, NATION_PRESETS } from '@/data';
import { Desk } from '@/components/desk/Desk';
import { MacroHub } from '@/components/desk/MacroHub';
import { TopBar } from '@/components/layout/TopBar';
import { DiplomacyPanel } from '@/components/desk/DiplomacyPanel';
import { TaxPanel } from '@/components/desk/TaxPanel';
import { BudgetPanel } from '@/components/desk/BudgetPanel';
import { RegimeTransitionPanel } from '@/components/desk/RegimeTransitionPanel';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('render màn hình khởi tạo quốc gia trên server', () => {
  it('render TitleScreen không phát sinh lỗi runtime', () => {
    useGameStore.setState({ game: null, screen: 'title' });
    const html = renderToStaticMarkup(<TitleScreen />);
    expect(html).toContain('QUỐC THƯ');
    expect(html).toContain('Chơi nhanh ngay');
    expect(html).toContain('Lập quốc gia mới');
    expect(html).toContain('Tự thiết kế Hiến pháp (7 bước)');
    expect(html).toContain('Phiên bản v4.1');
    expect(html).toContain('Xem cập nhật');
    expect(html).toContain('mục Bách khoa');
  });

  it('bấm Chơi nhanh ngay trên TitleScreen vào thẳng Quý 1 với Cộng hòa Pháp quyền Hiện đại', async () => {
    useGameStore.setState({ game: null, screen: 'title' });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<TitleScreen />));
      const quickStartBtn = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Chơi nhanh ngay'),
      );
      expect(quickStartBtn).toBeTruthy();
      await act(async () => quickStartBtn?.click());
      const state = useGameStore.getState();
      expect(state.screen).toBe('playing');
      expect(state.game?.setup.name).toBe('Liên bang Tân Hải');
      expect(state.game?.calendar.turn).toBe(1);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('render ChangelogDialog hiển thị đầy đủ lịch sử phiên bản từ v1.0 đến v4.1', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<ChangelogDialog open={true} onOpenChange={() => {}} />));
      const html = document.body.innerHTML;
      expect(html).toContain('Nhật ký Cập nhật');
      expect(html).toContain('v4.1');
      expect(html).toContain('v1.0');
      expect(html).toContain('Lõi Hiến pháp &amp; Tam quyền Phân lập');
      expect(html).toContain('Trải nghiệm Khởi đầu Nhanh &amp; Trực quan');
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });

  it('hiển thị Checklist 3 bước trong 2 Quý đầu trên Desk và cho phép Ẩn hướng dẫn', async () => {
    useUiStore.getState().resetOnboardingChecklist();
    useUiStore.getState().setDeskTab('urgent');
    useGameStore.getState().startNewGame({ ...NATION_PRESETS[0].setup, seed: 411, randomizeWorld: false });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<Desk />));
      expect(host.textContent).toContain('Việc cần làm Quý này');
      expect(host.textContent).toContain('Xử lý các Hồ sơ sự kiện đang chờ');
      expect(host.textContent).toContain('Xem Thuế & Ngân sách hoặc Chính sách');
      expect(host.textContent).toContain('Bấm nút "Kết thúc Quý" ở thanh dưới cùng để qua lượt');

      const hideBtn = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('Ẩn hướng dẫn'),
      );
      expect(hideBtn).toBeTruthy();
      await act(async () => hideBtn?.click());
      expect(host.textContent).not.toContain('Việc cần làm Quý này');

      // Kiểm tra ví dụ Dân luật hiện hành, có ghi nhận khả năng giao thoa án lệ
      expect(LEGAL_SYSTEM_MAP.civilLaw.examples).toContain('Pháp, Đức, Nhật Bản');
      expect(LEGAL_SYSTEM_MAP.civilLaw.examples).toContain('có thể giao thoa Án lệ');
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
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
