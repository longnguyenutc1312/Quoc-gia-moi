import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { selectCurrentDossierCode } from '@/store/selectors';
import { REGIME_MAP } from '@/data';
import { getQuarterLabel } from '@/engine/core/calendar';
import { cn } from '@/lib/utils';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { DossierFrame } from './DossierFrame';

export function BriefingReport() {
  const game = useGameStore((s) => s.game);
  const lastTurnSummary = useUiStore((s) => s.lastTurnSummary);
  if (!game) return null;

  const dossierCode = selectCurrentDossierCode(game, 'BC');
  const regimeMeta = REGIME_MAP[game.setup.regime];

  return (
    <DossierFrame
      title={`Báo cáo Tình hình Quốc gia — ${getQuarterLabel(game.calendar)}`}
      dossierCode={dossierCode}
      quarterLabel={getQuarterLabel(game.calendar)}
      classification="HỒ SƠ NỘI BỘ"
    >
      <div className="space-y-3">
        {lastTurnSummary &&
          lastTurnSummary.turn === game.calendar.turn &&
          (lastTurnSummary.activatedPolicies.length > 0 || lastTurnSummary.highlights.length > 0) && (
            <div className="rounded-md border border-primary/30 bg-primary/5 p-2.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" />
                Biến động lớn nhất vừa qua
              </div>
              {lastTurnSummary.activatedPolicies.length > 0 && (
                <div className="text-[11px] text-foreground">
                  <span className="font-medium">Chính sách vừa hoàn tất độ trễ: </span>
                  {lastTurnSummary.activatedPolicies.join(', ')}
                </div>
              )}
              {lastTurnSummary.highlights.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {lastTurnSummary.highlights.map((h) => (
                    <Badge
                      key={h.label}
                      variant="outline"
                      className={cn(
                        'text-[10px] font-semibold',
                        h.positive
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                      )}
                    >
                      {h.label} {h.deltaText}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

        <p className="text-xs text-muted-foreground leading-relaxed">
          <CodexText text={regimeMeta.description} />
        </p>

        {game.calendar.turn === 1 && game.startingTrait && (
          <div className="rounded-md border border-amber-500/35 bg-amber-500/10 p-2.5 text-xs">
            <div className="font-semibold text-amber-800 dark:text-amber-300">Đặc điểm Khởi đầu: {game.startingTrait}</div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Đặc điểm này được rút theo seed và định hình một phần nguồn lực ban đầu của quốc gia.</p>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            Nhật ký điều hành gần đây
          </div>
          <ul className="space-y-1.5 text-xs">
            {game.log.slice(0, 6).map((entry, idx) => (
              <li
                key={`${entry.turn}-${idx}`}
                className="flex items-start gap-2 rounded border bg-card/70 px-3 py-2"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-muted-foreground mr-1.5">
                    [Lượt {entry.turn}]
                  </span>
                  <span>{entry.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DossierFrame>
  );
}
