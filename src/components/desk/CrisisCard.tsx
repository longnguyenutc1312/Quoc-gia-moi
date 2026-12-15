import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { CRISES } from '@/data';
import { evaluateConditions } from '@/engine/events/conditions';
import { getQuarterLabel } from '@/engine/core/calendar';
import { formatDossierCode } from '@/lib/format';
import { playCrisisAlert, playStampSound } from '@/lib/sound';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DossierFrame } from './DossierFrame';

export function CrisisCard() {
  const game = useGameStore((s) => s.game);
  const resolveEvent = useGameStore((s) => s.resolveEvent);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const setHoveredOptionEffects = useUiStore((s) => s.setHoveredOptionEffects);

  if (!game) return null;

  const crisisCards = game.events.hand
    .map((h) => CRISES.find((c) => c.id === h.eventId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  if (crisisCards.length === 0) return null;

  return (
    <div className="space-y-4">
      {crisisCards.map((card) => {
        const activeNotes = (card.systemNotes ?? []).filter((n) =>
          evaluateConditions(game, n.when),
        );

        return (
          <div key={card.id} className="rounded-lg ring-2 ring-red-600/60">
            <DossierFrame
              title={card.title}
              dossierCode={formatDossierCode(game.calendar, card.dossierPrefix)}
              quarterLabel={getQuarterLabel(game.calendar)}
              classification="BÁO ĐỘNG ĐỎ • KHỦNG HOẢNG QUỐC GIA"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded bg-red-600/10 border border-red-600/30 px-3 py-2 text-xs text-red-700 dark:text-red-300 font-medium">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Khủng hoảng cấp quốc gia đang diễn ra — cần xử lý ngay trong Quý này!</span>
                </div>

                <p className="text-sm leading-relaxed text-foreground/90">
                  <CodexText text={card.body} />
                </p>

                {activeNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      <CodexText text={note.text} />
                    </span>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {card.options.map((opt) => {
                    const pcCost = opt.cost?.politicalCapital ?? 0;
                    const disabled = game.resources.politicalCapital < pcCost;

                    return (
                      <div
                        key={opt.id}
                        onMouseEnter={() => setHoveredOptionEffects(opt.effects)}
                        onMouseLeave={() => setHoveredOptionEffects(null)}
                        className="rounded-md border border-red-500/30 bg-card/85 p-3 transition-colors hover:border-red-600"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold">
                            <CodexText text={opt.label} />
                          </span>
                          {opt.chance && (
                            <Badge variant="destructive" className="text-[10px] whitespace-nowrap shrink-0">
                              Xác suất thành công {Math.round(opt.chance.p * 100)}%
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mb-2.5">
                          <CodexText text={opt.description} />
                        </p>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={disabled}
                          onClick={() => {
                            setHoveredOptionEffects(null);
                            const res = resolveEvent(card.id, opt.id);
                            if (!res.ok) {
                              toast.error(res.error ?? 'Không thể thực hiện.');
                              return;
                            }
                            if (soundEnabled) {
                              playCrisisAlert(sfxVolume);
                              playStampSound('reject', sfxVolume);
                            }
                            triggerStamp(opt.stamp, 'red');
                            toast.warning(`Đã xử lý khủng hoảng: ${opt.label}`);
                          }}
                        >
                          Thi hành lệnh khẩn cấp
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </DossierFrame>
          </div>
        );
      })}
    </div>
  );
}
