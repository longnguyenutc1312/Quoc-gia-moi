import { ArrowDown, ArrowUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface StatBarProps {
  label: string;
  value: number;
  delta?: number;
  previewDelta?: number;
  isPreviewActive?: boolean;
  approx?: boolean;
  subtitle?: string;
}

export function StatBar({
  label,
  value,
  delta = 0,
  previewDelta = 0,
  isPreviewActive = false,
  approx = false,
  subtitle,
}: StatBarProps) {
  const indicatorColor =
    value >= 65 ? 'bg-emerald-600' : value >= 35 ? 'bg-amber-500' : 'bg-rose-600';
  const showPreviewHighlight = isPreviewActive && Math.abs(previewDelta) >= 0.1;

  return (
    <div
      className={cn(
        'space-y-1 rounded-md transition-all',
        showPreviewHighlight && 'bg-primary/5 ring-1 ring-primary/50 px-1.5 py-1 -mx-1.5',
      )}
    >
      <div className="flex flex-wrap items-center justify-between text-xs gap-x-1 gap-y-0.5">
        <span className="min-w-0 flex-1 whitespace-normal break-words font-medium text-foreground">{label}</span>
        <div className="ml-auto flex items-center gap-1.5 shrink-0">
          {Math.abs(previewDelta) >= 0.1 && (
            <span
              title="Dự báo thay đổi khi Kết thúc Quý"
              className={cn(
                'inline-flex items-center shrink-0 whitespace-nowrap tabular-nums rounded px-1 py-0.5 text-[10px] font-semibold',
                showPreviewHighlight && 'animate-pulse ring-1 ring-current/30',
                previewDelta > 0
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
              )}
            >
              {previewDelta > 0 ? '↑ +' : '↓ −'}
              {Math.abs(previewDelta).toFixed(1)}
            </span>
          )}
          {Math.abs(delta) >= 0.1 && Math.abs(previewDelta) < 0.1 && (
            <span
              className={cn(
                'inline-flex items-center shrink-0 whitespace-nowrap tabular-nums text-[11px] font-semibold',
                delta > 0 ? 'text-emerald-600' : 'text-rose-600',
              )}
            >
              {delta > 0 ? <><ArrowUp className="h-3 w-3 shrink-0" />+</> : <><ArrowDown className="h-3 w-3 shrink-0" />−</>}
              {Math.abs(delta).toFixed(1)}
            </span>
          )}
          <span className={cn('font-bold tabular-nums shrink-0 whitespace-nowrap', approx && 'animate-intel-jitter')}>
            {approx ? `~${Math.round(value)}` : Math.round(value)}/100
          </span>
        </div>
      </div>
      <Progress value={value} indicatorClassName={indicatorColor} className="h-2" />
      {subtitle && <div className="text-[10px] text-muted-foreground">{subtitle}</div>}
    </div>
  );
}
