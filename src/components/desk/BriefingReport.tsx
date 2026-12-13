import { CheckCircle2, Clock } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { selectCurrentDossierCode } from '@/store/selectors';
import { REGIME_MAP } from '@/data';
import { getQuarterLabel } from '@/engine/core/calendar';
import { CodexText } from '@/components/codex/CodexText';
import { DossierFrame } from './DossierFrame';

export function BriefingReport() {
  const game = useGameStore((s) => s.game);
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
        <p className="text-xs text-muted-foreground leading-relaxed">
          <CodexText text={regimeMeta.description} />
        </p>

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
