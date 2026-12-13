import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { GameState } from '@/types';
import { computeAuditScorecard } from '@/engine/economy/macroExtended';
import { Badge } from '@/components/ui/badge';

interface AuditScorecardProps {
  game: GameState;
}

const VERDICT_ICON = {
  good: <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />,
  warn: <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />,
  bad: <XCircle className="h-4 w-4 text-rose-600 shrink-0" />,
};

export function AuditScorecard({ game }: AuditScorecardProps) {
  const scorecard = computeAuditScorecard(game);

  const gradeVariant =
    scorecard.grade === 'S' || scorecard.grade === 'A'
      ? 'success'
      : scorecard.grade === 'B'
        ? 'warning'
        : 'destructive';

  return (
    <div className="rounded-lg border bg-muted/20 p-3 space-y-2.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-foreground">
            Báo cáo Kiểm toán Cuối nhiệm kỳ
          </div>
          <div className="text-[11px] text-muted-foreground">
            Đối chiếu chỉ số bề nổi và năng lực thực chất của nền kinh tế
          </div>
        </div>
        <Badge variant={gradeVariant} className="text-xs px-2.5 py-0.5">
          Hạng {scorecard.grade} ({scorecard.score}/100)
        </Badge>
      </div>

      <div className="divide-y rounded border bg-background text-xs">
        {scorecard.rows.map((row) => (
          <div key={row.id} className="p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
            <div className="sm:col-span-3 font-semibold flex items-center gap-1.5">
              {VERDICT_ICON[row.verdict]}
              <span>{row.category}</span>
            </div>
            <div className="sm:col-span-4">
              <div className="text-[10px] text-muted-foreground">Bề nổi: {row.surfaceLabel}</div>
              <div className="font-medium">{row.surfaceValue}</div>
            </div>
            <div className="sm:col-span-5">
              <div className="text-[10px] text-muted-foreground">Thực chất: {row.realLabel}</div>
              <div className="font-semibold">{row.realValue}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{row.note}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
