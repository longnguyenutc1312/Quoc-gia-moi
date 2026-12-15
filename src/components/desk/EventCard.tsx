import { FileWarning, Lock, Unlock, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { ALL_EVENTS } from '@/data';
import { evaluateConditions } from '@/engine/events/conditions';
import { asEventOption, getContextualEventOptions } from '@/engine/events/dynamicOptions';
import { generateCabinetDebate, type CabinetDebateAction } from '@/engine/events/cabinetDebate';
import { getQuarterLabel } from '@/engine/core/calendar';
import { formatDossierCode } from '@/lib/format';
import { playStampSound } from '@/lib/sound';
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

export function EventCard() {
  const game = useGameStore((s) => s.game);
  const resolveEvent = useGameStore((s) => s.resolveEvent);
  const resolveContextualEvent = useGameStore((s) => s.resolveContextualEvent);
  const resolveCabinetDebate = useGameStore((s) => s.resolveCabinetDebate);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const setHoveredOptionEffects = useUiStore((s) => s.setHoveredOptionEffects);
  const lastDecisionFallout = useUiStore((s) => s.lastDecisionFallout);
  const setLastDecisionFallout = useUiStore((s) => s.setLastDecisionFallout);
  const [completedCards, setCompletedCards] = useState<string[]>([]);

  if (!game) return null;

  const eventCards = game.events.hand
    .map((h) => ALL_EVENTS.find((c) => c.id === h.eventId))
    .filter(
      (c): c is NonNullable<typeof c> =>
        Boolean(
          c &&
            (c.deck === 'dilemma' ||
              c.deck === 'diplomacy' ||
              c.deck === 'multipolar' ||
              c.deck === 'exile'),
        ),
    );
  const visibleCards = [
    ...eventCards,
    ...completedCards
      .filter((id) => !eventCards.some((card) => card.id === id))
      .map((id) => ALL_EVENTS.find((card) => card.id === id))
      .filter((card): card is NonNullable<typeof card> => Boolean(card)),
  ];

  if (visibleCards.length === 0) return null;

  return (
    <div className="space-y-4">
      {visibleCards.map((card) => {
        const completed = completedCards.includes(card.id);
        const contextualOptions = getContextualEventOptions(game, card);
        const delayOption = contextualOptions.find((option) => option.source === 'delay');
        const extraOptions = [
          contextualOptions.find((option) => option.source === 'delegation'),
          contextualOptions.find((option) => option.source === 'institutional'),
        ].filter((option): option is NonNullable<typeof option> => Boolean(option));
        const displayedOptions = [...card.options, ...extraOptions.map(asEventOption)];
        const debate = generateCabinetDebate(game, card);
        const fallout = lastDecisionFallout?.eventId === card.id ? lastDecisionFallout : null;
      const activeNotes = (card.systemNotes ?? []).filter((n) =>
          evaluateConditions(game, n.when),
        );

        return (
          <DossierFrame
            key={card.id}
            title={card.title}
            dossierCode={formatDossierCode(game.calendar, card.dossierPrefix)}
            quarterLabel={getQuarterLabel(game.calendar)}
            classification={
              card.deck === 'diplomacy'
                ? 'HỒ SƠ ĐỐI NGOẠI'
                : card.deck === 'multipolar'
                  ? 'TRẬT TỰ THẾ GIỚI'
                  : card.deck === 'exile'
                    ? 'HỒ SƠ LƯU VONG'
                    : 'TIẾN THOÁI LƯỠNG NAN'
            }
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

              {debate && !completed && (
                <section className="space-y-2 rounded-md border border-primary/30 bg-primary/5 p-3" aria-label="Tranh luận Nội các">
                  <div className="flex items-center gap-2 text-xs font-bold"><Users className="h-4 w-4" />{debate.title}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {debate.sides.map(({ minister, position, efficiency }) => (
                      <div key={minister.id} className="rounded border bg-card/70 p-2 text-xs">
                        <p className="font-semibold">{minister.title} {minister.name}</p>
                        <p className="text-muted-foreground">{position}; hiệu suất {efficiency.toFixed(2)}.</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{debate.recommendation}</p>
                  {debate.advisorName && <p className="text-xs">Cố vấn: {debate.advisorName}{debate.advisorTier ? ` — cấp ${debate.advisorTier}` : ''}.</p>}
                </section>
              )}

              {fallout && (
                <section className="space-y-2 rounded-md border border-emerald-600/40 bg-emerald-600/5 p-3" aria-label="Dư âm quyết định">
                  <p className="text-xs font-bold">Dư âm quyết định</p>
                  <p className="text-xs">{fallout.narrative}</p>
                  <p className="text-xs italic text-muted-foreground">Báo chí: {fallout.press}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {fallout.chips.map((chip, index) => (
                      <Badge key={`${chip.label}-${index}`} variant={chip.tone === 'negative' ? 'destructive' : 'outline'} className="text-[10px]">
                        {chip.label}: {chip.value}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {!completed && displayedOptions.map((opt) => {
                  const contextual = contextualOptions.find((item) => item.id === opt.id);
                  const pcCost = opt.cost?.politicalCapital ?? 0;
                  const meetsReq = !opt.requires || evaluateConditions(game, opt.requires);
                  const unlocked = contextual?.unlocked ?? true;
                  const disabled = !meetsReq || !unlocked || game.resources.politicalCapital < pcCost;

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
                            {contextual?.source === 'delegation' ? 'Ủy quyền' : contextual?.source === 'institutional' ? 'Thể chế' : contextual?.source === 'delay' ? 'Trì hoãn' : TAG_LABELS[opt.tag] ?? opt.tag}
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
                      {contextual?.lockReason && <p className="mb-2 text-xs font-medium text-destructive">Đang khóa: {contextual.lockReason}</p>}
                      {!meetsReq && !contextual && <p className="mb-2 text-xs font-medium text-destructive">Đang khóa: Chưa đáp ứng điều kiện của phương án.</p>}
                      {contextual?.successProbability !== undefined && <p className="mb-2 text-xs">Khả năng thành công ước tính: {Math.round(contextual.successProbability * 100)}%.</p>}

                      {contextual?.unlocked === false || (!meetsReq || game.resources.politicalCapital < pcCost) ? (
                        <Button size="sm" disabled><Lock className="mr-1 h-3.5 w-3.5" />{contextual?.lockReason ? `Đang khóa — ${contextual.lockReason}` : !meetsReq ? 'Đang khóa — Chưa đáp ứng điều kiện của phương án.' : 'Đang khóa — Không đủ Vốn CT.'}</Button>
                      ) : (
                      <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        disabled={disabled}
                        onClick={() => {
                          setHoveredOptionEffects(null);
                          const res = contextual?.action === 'delay'
                            ? resolveContextualEvent(card.id, opt.id)
                            : contextual
                              ? resolveContextualEvent(card.id, opt.id)
                              : resolveEvent(card.id, opt.id);
                          if (!res.ok) {
                            toast.error(res.error ?? 'Không thể phê duyệt.');
                            return;
                          }
                          if (soundEnabled) playStampSound();
                          triggerStamp(
                            opt.stamp,
                            opt.stamp === 'PHỦ QUYẾT' || opt.stamp === 'KHẨN' || opt.stamp === 'VI HIẾN'
                              ? 'red'
                              : 'blue',
                          );
                          setCompletedCards((ids) => ids.includes(card.id) ? ids : [...ids, card.id]);
                          toast.success(`Đã quyết định: ${opt.label}`);
                        }}
                      >
                        <Unlock className="mr-1 h-3.5 w-3.5" />Đóng dấu phê duyệt
                      </Button>
                      {debate && contextual?.action !== 'delay' && (
                        <Button size="sm" variant="outline" disabled={disabled} onClick={() => {
                          setHoveredOptionEffects(null);
                          const action: CabinetDebateAction = 'compromise';
                          const res = resolveCabinetDebate(card.id, opt.id, action);
                          if (!res.ok) { toast.error(res.error ?? 'Không thể thực hiện thỏa hiệp.'); return; }
                          if (soundEnabled) playStampSound();
                          triggerStamp(opt.stamp, 'blue');
                          setCompletedCards((ids) => ids.includes(card.id) ? ids : [...ids, card.id]);
                          toast.success(`Đã thỏa hiệp: ${opt.label}`);
                        }}>Thỏa hiệp tại Nội các</Button>
                      )}
                      </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {!completed && delayOption && (
                <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                  <Button size="sm" variant="outline" disabled={!delayOption.unlocked} onClick={() => {
                    setHoveredOptionEffects(null);
                    const result = resolveContextualEvent(card.id, delayOption.id);
                    if (!result.ok) { toast.error(result.error ?? 'Không thể trì hoãn quyết định.'); return; }
                    setCompletedCards((ids) => ids.includes(card.id) ? ids : [...ids, card.id]);
                    toast.success('Đã chuyển hồ sơ sang Quý kế tiếp.');
                  }}>
                    {delayOption.unlocked ? <Unlock className="mr-1 h-3.5 w-3.5" /> : <Lock className="mr-1 h-3.5 w-3.5" />}
                    Trì hoãn một Quý
                  </Button>
                  {!delayOption.unlocked && delayOption.lockReason && <span className="text-xs text-destructive">{delayOption.lockReason}</span>}
                </div>
              )}
              {completed && <Button size="sm" onClick={() => {
                setCompletedCards((ids) => ids.filter((id) => id !== card.id));
                if (fallout) setLastDecisionFallout(null);
              }}>Tiếp tục</Button>}
            </div>
          </DossierFrame>
        );
      })}
    </div>
  );
}
