import { ArrowDown, ArrowUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface StatBarProps {
  label: string;
  value: number;
  delta?: number;
  approx?: boolean;
  subtitle?: string;
}

export function StatBar({ label, value, delta = 0, approx = false, subtitle }: StatBarProps) {
  const indicatorColor =
    value >= 65 ? 'bg-emerald-600' : value >= 35 ? 'bg-amber-500' : 'bg-rose-600';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-1.5">
          {Math.abs(delta) >= 0.1 && (
            <span
              className={cn(
                'inline-flex items-center text-[11px] font-semibold',
                delta > 0 ? 'text-emerald-600' : 'text-rose-600',
              )}
            >
              {delta > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
              {Math.abs(delta).toFixed(1)}
            </span>
          )}
          <span className={cn('font-bold tabular-nums', approx && 'animate-intel-jitter')}>
            {approx ? `~${Math.round(value)}` : Math.round(value)}/100
          </span>
        </div>
      </div>
      <Progress value={value} indicatorClassName={indicatorColor} className="h-2" />
      {subtitle && <div className="text-[10px] text-muted-foreground">{subtitle}</div>}
    </div>
  );
}
