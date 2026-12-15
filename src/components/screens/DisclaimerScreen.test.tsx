import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DISCLAIMER_WAIT_SECONDS, DisclaimerScreen } from './DisclaimerScreen';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('DisclaimerScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hiển thị tuyên bố mô phỏng và bắt buộc đợi 5 giây trước khi cho phép tiếp tục', async () => {
    const onAccept = vi.fn();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);

    try {
      await act(async () => {
        root.render(<DisclaimerScreen onAccept={onAccept} />);
      });

      expect(host.textContent).toContain('phi lợi nhuận');
      expect(host.textContent).toContain('Tính hư cấu tuyệt đối');
      expect(host.textContent).toContain('quốc kỳ');
      expect(host.textContent).toContain('Cảnh báo nội dung');
      expect(host.textContent).toContain('giải trí');

      const button = host.querySelector('button');
      expect(button).not.toBeNull();
      expect(button?.disabled).toBe(true);
      expect(button?.textContent).toContain(`${DISCLAIMER_WAIT_SECONDS}s`);

      // Thử bấm trước khi hết 5s
      await act(async () => {
        button?.click();
      });
      expect(onAccept).not.toHaveBeenCalled();

      // Trôi qua 4 giây -> vẫn phải đợi
      for (let i = 0; i < DISCLAIMER_WAIT_SECONDS - 1; i++) {
        await act(async () => {
          vi.advanceTimersByTime(1000);
        });
      }
      expect(button?.disabled).toBe(true);
      expect(button?.textContent).toContain('1s');

      // Trôi qua giây thứ 5 -> mở khóa nút
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      expect(button?.disabled).toBe(false);
      expect(button?.textContent).toContain('Tôi đã hiểu');

      await act(async () => {
        button?.click();
      });
      expect(onAccept).toHaveBeenCalledTimes(1);
    } finally {
      await act(async () => {
        root.unmount();
      });
      host.remove();
    }
  });
});
