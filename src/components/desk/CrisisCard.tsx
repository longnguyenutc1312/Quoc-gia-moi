import { AlertTriangle, Lock, ShieldAlert, Unlock, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { CRISES } from '@/data';
import { evaluateConditions } from '@/engine/events/conditions';
import { asEventOption, getContextualEventOptions } from '@/engine/events/dynamicOptions';
import { generateCabinetDebate } from '@/engine/events/cabinetDebate';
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
  const resolveContextualEvent = useGameStore((s) => s.resolveContextualEvent);
  const resolveCabinetDebate = useGameStore((s) => s.resolveCabinetDebate);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const setHoveredOptionEffects = useUiStore((s) => s.setHoveredOptionEffects);
  const lastDecisionFallout = useUiStore((s) => s.lastDecisionFallout);
  const setLastDecisionFallout = useUiStore((s) => s.setLastDecisionFallout);
  const [completedCards, setCompletedCards] = useState<string[]>([]);

  if (!game) return null;

  const crisisCards = game.events.hand
    .map((h) => CRISES.find((c) => c.id === h.eventId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const visibleCards = [
    ...crisisCards,
    ...completedCards
      .filter((id) => !crisisCards.some((card) => card.id === id))
      .map((id) => CRISES.find((card) => card.id === id))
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

                {debate && !completed && (
                  <section className="space-y-2 rounded-md border border-red-500/30 bg-red-600/5 p-3" aria-label="Tranh luận Nội các">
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
                      {fallout.chips.map((chip, index) => <Badge key={`${chip.label}-${index}`} variant={chip.tone === 'negative' ? 'destructive' : 'outline'} className="text-[10px]">{chip.label}: {chip.value}</Badge>)}
                    </div>
                  </section>
                )}

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  {!completed && displayedOptions.map((opt) => {
                    const contextual = contextualOptions.find((item) => item.id === opt.id);
                    const pcCost = opt.cost?.politicalCapital ?? 0;
                    const disabled = game.resources.politicalCapital < pcCost || contextual?.unlocked === false;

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
                          <Badge variant="outline" className="text-[10px] whitespace-nowrap shrink-0">{contextual?.source === 'delegation' ? 'Ủy quyền' : contextual?.source === 'institutional' ? 'Thể chế' : contextual?.source === 'delay' ? 'Trì hoãn' : 'Khẩn cấp'}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2.5">
                          <CodexText text={opt.description} />
                        </p>
                        {contextual?.lockReason && <p className="mb-2 text-xs font-medium text-destructive">Đang khóa: {contextual.lockReason}</p>}
                        {!contextual && game.resources.politicalCapital < pcCost && <p className="mb-2 text-xs font-medium text-destructive">Đang khóa: Không đủ Vốn CT cho phương án này.</p>}
                        {contextual?.successProbability !== undefined && <p className="mb-2 text-xs">Khả năng thành công ước tính: {Math.round(contextual.successProbability * 100)}%.</p>}
                        {contextual?.unlocked === false || game.resources.politicalCapital < pcCost ? <Button size="sm" variant="destructive" disabled><Lock className="mr-1 h-3.5 w-3.5" />{contextual?.lockReason ? `Đang khóa — ${contextual.lockReason}` : 'Đang khóa — Không đủ Vốn CT.'}</Button> : <div className="flex flex-wrap gap-2"><Button
                          size="sm"
                          variant="destructive"
                          disabled={disabled}
                          onClick={() => {
                            setHoveredOptionEffects(null);
                            const res = contextual?.action === 'delay'
                              ? resolveContextualEvent(card.id, opt.id)
                              : contextual
                                ? resolveContextualEvent(card.id, opt.id)
                                : resolveEvent(card.id, opt.id);
                            if (!res.ok) {
                              toast.error(res.error ?? 'Không thể thực hiện.');
                              return;
                            }
                            if (soundEnabled) {
                              playCrisisAlert(sfxVolume);
                              playStampSound('reject', sfxVolume);
                            }
                            triggerStamp(opt.stamp, 'red');
                            setCompletedCards((ids) => ids.includes(card.id) ? ids : [...ids, card.id]);
                            toast.warning(`Đã xử lý khủng hoảng: ${opt.label}`);
                          }}
                        >
                          <Unlock className="mr-1 h-3.5 w-3.5" />Thi hành lệnh khẩn cấp
                        </Button>{debate && contextual?.action !== 'delay' && <Button size="sm" variant="outline" disabled={disabled} onClick={() => {
                          setHoveredOptionEffects(null);
                          const res = resolveCabinetDebate(card.id, opt.id, 'compromise');
                          if (!res.ok) { toast.error(res.error ?? 'Không thể thỏa hiệp tại Nội các.'); return; }
                          if (soundEnabled) playStampSound('reject', sfxVolume);
                          triggerStamp(opt.stamp, 'red');
                          setCompletedCards((ids) => ids.includes(card.id) ? ids : [...ids, card.id]);
                          toast.warning(`Đã thỏa hiệp xử lý khủng hoảng: ${opt.label}`);
                        }}>Thỏa hiệp tại Nội các</Button>}</div>}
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
          </div>
        );
      })}
    </div>
  );
}
