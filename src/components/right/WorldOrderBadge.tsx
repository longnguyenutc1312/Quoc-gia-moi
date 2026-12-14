import { Globe, ShieldAlert, Sparkles } from 'lucide-react';
import { WORLD_ORDER_META } from '@/engine/world/globalOrder';
import { useGameStore } from '@/store/useGameStore';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

const ORDER_BADGE_CLASS = {
  rulesBased: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/40',
  coldWar: 'bg-amber-600/15 text-amber-700 dark:text-amber-300 border-amber-600/40',
  anarchy: 'bg-rose-600/15 text-rose-700 dark:text-rose-300 border-rose-600/40',
};

export function WorldOrderBadge() {
  const globalOrder = useGameStore((s) => s.game?.globalOrder);
  if (!globalOrder || !globalOrder.enabled) return null;

  const meta = WORLD_ORDER_META[globalOrder.worldOrder];
  const Icon =
    globalOrder.worldOrder === 'rulesBased'
      ? Sparkles
      : globalOrder.worldOrder === 'anarchy'
        ? ShieldAlert
        : Globe;

  return (
    <Card className="border-primary/25">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-serif text-sm flex items-center gap-1.5">
            <Icon className="h-4 w-4 text-primary" />
            Trật tự Thế giới
          </CardTitle>
          <Badge variant="outline" className={ORDER_BADGE_CLASS[globalOrder.worldOrder]}>
            {meta.shortLabel}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-xs">
        <p className="text-muted-foreground leading-relaxed">{meta.description}</p>
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-muted-foreground">Căng thẳng toàn cầu</span>
            <span className="font-mono font-semibold">{Math.round(globalOrder.globalTension)}/100</span>
          </div>
          <Progress value={globalOrder.globalTension} className="h-1.5" />
        </div>
        <div className="text-[11px] text-muted-foreground">
          Chu kỳ đánh giá dịch chuyển còn: <strong>{globalOrder.nextShiftInTurns}</strong> Quý
        </div>
      </CardContent>
    </Card>
  );
}
