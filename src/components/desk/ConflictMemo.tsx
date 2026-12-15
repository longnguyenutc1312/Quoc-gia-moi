import { FileWarning } from 'lucide-react';
import { toast } from 'sonner';
import { CONFLICT_MEMO_MAP } from '@/data';
import { formatDossierCode } from '@/lib/format';
import { getQuarterLabel } from '@/engine/core/calendar';
import { playStampSound } from '@/lib/sound';
import { evaluateConditions } from '@/engine/events/conditions';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DossierFrame } from './DossierFrame';

const TAG_LABELS: Record<string, string> = {
  lawful: 'Pháp quyền',
  hardline: 'Cứng rắn',
  pragmatic: 'Thực dụng',
  concession: 'Nhượng bộ',
};

export function ConflictMemo() {
  const game = useGameStore((s) => s.game);
  const resolveConflictMemo = useGameStore((s) => s.resolveConflictMemo);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const setHoveredOptionEffects = useUiStore((s) => s.setHoveredOptionEffects);

  if (!game) return null;

  const pendingMemos = game.events.hand
    .map((h) => CONFLICT_MEMO_MAP[h.eventId])
    .filter(Boolean);

  if (pendingMemos.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-dossier-border bg-dossier/50 p-5 text-center space-y-1">
        <div className="font-serif text-sm font-semibold">
          Không còn Tờ trình Xung đột tồn đọng trong Quý này
        </div>
        <p className="text-xs text-muted-foreground">
          Bạn có thể điều chỉnh Thuế, Ngân sách 5 Bộ hoặc ban hành Chính sách mới trước khi bấm
          &quot;Kết thúc Quý&quot;.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pendingMemos.map((card) => {
        const activeNotes = (card.systemNotes ?? []).filter((n) =>
          evaluateConditions(game, n.when),
        );

        return (
          <DossierFrame
            key={card.id}
            title={card.title}
            dossierCode={formatDossierCode(game.calendar, card.dossierPrefix)}
            quarterLabel={getQuarterLabel(game.calendar)}
            classification="MẬT • TỜ TRÌNH XUNG ĐỘT"
          >
            <div className="space-y-3">
              <p className="text-sm leading-relaxed text-foreground/90">
                <CodexText text={card.body} />
              </p>

              {activeNotes.map((note, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300"
                >
                  <FileWarning className="h-4 w-4 shrink-0 mt-0.5" />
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
                      className="rounded-md border bg-card/80 p-3 transition-colors hover:border-primary/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-bold">
                            <CodexText text={opt.label} />
                          </span>
                          <Badge variant="outline" className="text-[10px] whitespace-nowrap shrink-0">
                            {TAG_LABELS[opt.tag] ?? opt.tag}
                          </Badge>
                        </div>
                        {pcCost > 0 && (
                          <Badge variant="secondary" className="text-[10px] whitespace-nowrap shrink-0">
                            -{pcCost} Vốn CT
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground mb-2.5">
                        <CodexText text={opt.description} />
                      </p>

                      <Button
                        size="sm"
                        disabled={disabled}
                        onClick={() => {
                          setHoveredOptionEffects(null);
                          const res = resolveConflictMemo(card.id, opt.id);
                          if (!res.ok) {
                            toast.error(res.error ?? 'Không thể phê duyệt.');
                            return;
                          }
                          if (soundEnabled) playStampSound();
                          triggerStamp(
                            opt.stamp,
                            opt.stamp === 'PHỦ QUYẾT' || opt.stamp === 'KHẨN' ? 'red' : 'blue',
                          );
                          toast.success(`Đã phân xử: ${opt.label}`);
                        }}
                      >
                        Đóng dấu phê duyệt
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          </DossierFrame>
        );
      })}
    </div>
  );
}
