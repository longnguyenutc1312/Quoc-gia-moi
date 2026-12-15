import type { FlagConfig } from '@/types';
import { FlagSvg } from './FlagSvg';
import { RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FlagPickerProps {
  value: FlagConfig;
  onChange: (next: FlagConfig) => void;
  onRandomize?: () => void;
}

const LAYOUTS: Array<{ id: FlagConfig['layout']; label: string }> = [
  { id: 'horizontal', label: '3 sọc ngang' },
  { id: 'vertical', label: '3 sọc dọc' },
  { id: 'canton', label: 'Ô góc (Canton)' },
  { id: 'diagonal', label: 'Chéo góc' },
];

const EMBLEMS: Array<{ id: FlagConfig['emblem']; label: string }> = [
  { id: 'star', label: 'Sao la bàn 8 cánh' },
  { id: 'sun', label: 'Mặt trời' },
  { id: 'lotus', label: 'Hoa sen' },
  { id: 'eagle', label: 'Đại bàng' },
  { id: 'none', label: 'Không biểu tượng' },
];

const PALETTE = [
  '#1e3a5f',
  '#991b1b',
  '#0f766e',
  '#1d4ed8',
  '#18181b',
  '#f8fafc',
  '#fbbf24',
  '#c8a24b',
  '#15803d',
  '#7c2d12',
];

export function FlagPicker({ value, onChange, onRandomize }: FlagPickerProps) {
  const updateColor = (idx: 0 | 1 | 2, color: string) => {
    const nextColors: [string, string, string] = [...value.colors] as [string, string, string];
    nextColors[idx] = color;
    onChange({ ...value, colors: nextColors });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-5 items-start rounded-md border bg-card p-4">
      <div className="flex flex-col items-center gap-2">
        <div className="bg-muted/50 p-3 rounded-lg border border-border shadow-sm">
          <FlagSvg flag={value} className="w-44 h-28" />
        </div>
        <span className="text-[11px] text-muted-foreground">Xem trước Quốc kỳ</span>
        {onRandomize && (
          <Button
            size="sm"
            variant="outline"
            className="mt-2 text-xs gap-1.5"
            onClick={onRandomize}
          >
            <RefreshCcw className="h-3 w-3" /> Ngẫu nhiên
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <div className="text-xs font-semibold mb-1.5">Bố cục lá cờ</div>
          <div className="flex flex-wrap gap-1.5">
            {LAYOUTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...value, layout: item.id })}
                className={cn(
                  'rounded border px-2.5 py-1 text-xs transition-colors',
                  value.layout === item.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-accent',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold mb-1.5">Biểu tượng trung tâm</div>
          <div className="flex flex-wrap gap-1.5">
            {EMBLEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...value, emblem: item.id })}
                className={cn(
                  'rounded border px-2.5 py-1 text-xs transition-colors',
                  value.emblem === item.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-accent',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {([0, 1, 2] as const).map((idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-[11px] font-medium text-muted-foreground">
                Màu {idx === 0 ? 'chính' : idx === 1 ? 'nền' : 'nhấn'}
              </div>
              <div className="flex flex-wrap gap-1">
                {PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Chọn màu ${hex}`}
                    onClick={() => updateColor(idx, hex)}
                    className={cn(
                      'h-5 w-5 rounded-sm border transition-transform',
                      value.colors[idx] === hex ? 'ring-2 ring-primary scale-110' : 'opacity-85',
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
