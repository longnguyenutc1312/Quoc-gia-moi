import { useGameStore } from '@/store/useGameStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function buildPolyline(values: number[], width: number, height: number, min = 0, max = 100): string {
  if (values.length === 0) return '';
  if (values.length === 1) {
    const y = height - ((values[0] - min) / Math.max(1, max - min)) * height;
    return `0,${y} ${width},${y}`;
  }
  return values
    .map((val, i) => {
      const x = (i / (values.length - 1)) * width;
      const clamped = Math.min(max, Math.max(min, val));
      const y = height - ((clamped - min) / Math.max(1, max - min)) * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function HistoryChart() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;

  const history = game.history.slice(-16);
  const w = 240;
  const h = 68;

  const stabilityLine = buildPolyline(
    history.map((s) => s.stability),
    w,
    h,
  );
  const lawLine = buildPolyline(
    history.map((s) => s.core.ruleOfLaw),
    w,
    h,
  );
  const approvalLine = buildPolyline(
    history.map((s) => s.approval),
    w,
    h,
  );

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-serif">Biểu đồ Diễn biến ({history.length} Quý)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20 rounded border bg-muted/20 p-1">
          <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="currentColor" strokeOpacity={0.12} />
          <polyline fill="none" stroke="#10b981" strokeWidth="2" points={stabilityLine} />
          <polyline fill="none" stroke="#3b82f6" strokeWidth="2" points={lawLine} />
          <polyline fill="none" stroke="#f59e0b" strokeWidth="2" points={approvalLine} />
        </svg>

        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            Ổn định
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-500" />
            Pháp quyền
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
            Ủng hộ
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
