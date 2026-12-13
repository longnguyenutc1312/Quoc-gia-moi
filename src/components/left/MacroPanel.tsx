import { useGameStore } from '@/store/useGameStore';
import { perceive } from '@/engine/perception';
import { formatBillion, formatPercent } from '@/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MacroPanel() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;

  const perceived = perceive(game);
  const { macro, isNoisy } = perceived;
  const prefix = isNoisy ? '~' : '';
  const items = [
    { label: 'Ổn định xã hội', value: `${prefix}${macro.stability}%` },
    { label: 'Tín nhiệm Chính phủ', value: `${prefix}${macro.approval}%` },
    { label: 'GDP danh nghĩa', value: formatBillion(macro.gdp) },
    { label: 'Tăng trưởng GDP', value: formatPercent(macro.gdpGrowth, 1, true) },
    { label: 'Lạm phát', value: `${prefix}${formatPercent(macro.inflation, 1)}` },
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
          {items.map((item) => (
            <div key={item.label} className="rounded border bg-muted/35 px-2.5 py-1.5">
              <div className="text-[10px] text-muted-foreground">{item.label}</div>
              <div className="font-semibold text-foreground">{item.value}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
