import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { perceive } from '@/engine/perception';
import { formatBillion, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MacroPanel() {
  const game = useGameStore((s) => s.game);
  const isPreviewActive = useUiStore((s) => s.hoveredOptionEffects !== null);
  const { macroDeltas } = usePreviewImpact();
  if (!game) return null;

  const perceived = perceive(game);
  const { macro, isNoisy } = perceived;
  const prefix = isNoisy ? '~' : '';
  const items: Array<{ label: string; value: string; delta?: number; invertGood?: boolean; suffix?: string }> = [
    { label: 'Ổn định xã hội', value: `${prefix}${macro.stability}%`, delta: macroDeltas.stability },
    { label: 'Tín nhiệm Chính phủ', value: `${prefix}${macro.approval}%`, delta: macroDeltas.approval },
    { label: 'GDP danh nghĩa', value: formatBillion(macro.gdp) },
    { label: 'Tăng trưởng GDP', value: formatPercent(macro.gdpGrowth, 1, true), delta: macroDeltas.gdpGrowth, suffix: '%' },
    { label: 'Lạm phát', value: `${prefix}${formatPercent(macro.inflation, 1)}`, delta: macroDeltas.inflation, invertGood: true, suffix: '%' },
    { label: 'Tham nhũng', value: `${prefix}${macro.corruption}%` },
    { label: 'Nợ công', value: formatBillion(macro.publicDebt) },
    { label: 'Hạng tín nhiệm', value: macro.creditRating },
  ];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-serif">Kinh tế Vĩ mô &amp; Xã hội</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {items.map((item) => {
            const hasDelta = typeof item.delta === 'number' && Math.abs(item.delta) >= 0.1;
            const good = item.invertGood ? (item.delta ?? 0) < 0 : (item.delta ?? 0) > 0;
            return (
              <div
                key={item.label}
                className={cn(
                  'rounded border bg-muted/35 px-2.5 py-1.5 transition-all',
                  isPreviewActive && hasDelta && 'ring-1 ring-primary/50 bg-primary/5',
                )}
              >
                <div className="text-[10px] text-muted-foreground">{item.label}</div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-foreground">{item.value}</span>
                  {hasDelta && (
                    <span
                      className={cn(
                        'rounded px-1 text-[10px] font-semibold tabular-nums',
                        isPreviewActive && 'animate-pulse',
                        good
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
                      )}
                    >
                      {(item.delta ?? 0) > 0 ? '+' : ''}
                      {(item.delta ?? 0).toFixed(1)}
                      {item.suffix ?? ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
