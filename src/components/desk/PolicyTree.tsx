import { useState } from 'react';
import { CheckCircle2, Clock, Lock, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { MinistryId, PolicyNode } from '@/types';
import { FACTION_MAP, MINISTRIES, POLICIES } from '@/data';
import { canEnactPolicy } from '@/engine/policies/policyTree';
import { formatBillion } from '@/lib/format';
import { formatEffectsSummary, getPolicyImpactChips } from '@/lib/policyFormat';
import { playStampSound } from '@/lib/sound';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore } from '@/store/useUiStore';
import { CodexText } from '@/components/codex/CodexText';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function PolicyTree() {
  const [activeMinistry, setActiveMinistry] = useState<MinistryId>('finance');
  const game = useGameStore((s) => s.game);
  const enactPolicy = useGameStore((s) => s.enactPolicy);
  const soundEnabled = useUiStore((s) => s.soundEnabled);
  const triggerStamp = useUiStore((s) => s.triggerStamp);
  const setHoveredOptionEffects = useUiStore((s) => s.setHoveredOptionEffects);

  if (!game) return null;

  const renderPolicyCard = (node: PolicyNode) => {
    const enacted = game.policies.enacted[node.id];
    const isLocked = game.policies.locked.includes(node.id);
    const eligibility = canEnactPolicy(game, node.id);

    let statusBadge = (
      <Badge variant="outline" className="text-[10px] whitespace-nowrap shrink-0">
        Cấp {node.tier}
      </Badge>
    );

    if (enacted?.active) {
      statusBadge = (
        <Badge variant="success" className="text-[10px] gap-1 whitespace-nowrap shrink-0">
          <CheckCircle2 className="h-3 w-3" />
          Đang hiệu lực
        </Badge>
      );
    } else if (enacted && !enacted.active) {
      statusBadge = (
        <Badge variant="warning" className="text-[10px] gap-1 whitespace-nowrap shrink-0">
          <Clock className="h-3 w-3" />
          Còn {enacted.lagRemaining} Quý
        </Badge>
      );
    } else if (isLocked) {
      statusBadge = (
        <Badge variant="destructive" className="text-[10px] gap-1 whitespace-nowrap shrink-0">
          <Lock className="h-3 w-3" />
          Khóa chéo
        </Badge>
      );
    }

    const factionChips = Object.entries(node.factionReactions)
      .filter(([, v]) => typeof v === 'number' && v !== 0)
      .map(([fId, val]) => ({
        name: FACTION_MAP[fId as keyof typeof FACTION_MAP]?.name.split('&')[0].trim() ?? fId,
        val: val as number,
      }));
    const impactChips = getPolicyImpactChips(node);
    const previewEffects = [
      ...node.effects,
      ...node.ongoing,
    ];
    const actionSummary = formatEffectsSummary(node.effects);

    return (
      <div
        key={node.id}
        className={cn(
          'flex flex-col h-full rounded-md border p-3 gap-2 transition-colors',
          enacted?.active
            ? 'border-emerald-500/50 bg-emerald-500/5'
            : enacted
              ? 'border-amber-500/50 bg-amber-500/5'
              : isLocked
                ? 'border-border/50 bg-muted/40 opacity-65'
                : 'bg-card/80',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold leading-snug">{node.name}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">
              Chi phí: {node.pcCost} PC • {formatBillion(node.budgetCost)} • Duy trì{' '}
              {formatBillion(node.upkeep)}/Quý • Độ trễ {node.baseLag} Quý
            </div>
          </div>
          {statusBadge}
        </div>

        <p className="text-[11px] text-muted-foreground leading-relaxed">
          <CodexText text={node.description} />
        </p>

        {impactChips.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {impactChips.map((chip, idx) => (
              <span
                key={`${chip.label}-${idx}`}
                className={cn(
                  'rounded px-1.5 py-0.5 text-[10px] font-medium border',
                  chip.tone === 'positive'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : chip.tone === 'negative'
                      ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                      : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300',
                )}
              >
                {chip.label}
              </span>
            ))}
          </div>
        )}

        {factionChips.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {factionChips.map((chip) => (
              <span
                key={chip.name}
                className={cn(
                  'rounded px-1.5 py-0.5 text-[10px] font-medium border',
                  chip.val > 0
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
                )}
              >
                {chip.name} {chip.val > 0 ? `+${chip.val}` : chip.val}
              </span>
            ))}
          </div>
        )}

        {!enacted && !isLocked && (
          <div className="mt-auto pt-3 space-y-1.5">
            {!eligibility.ok && eligibility.reasons[0] && (
              <div className="text-[10px] text-amber-700 dark:text-amber-400">
                • {eligibility.reasons[0]}
              </div>
            )}
            {(() => {
              const pendingBill = game.legislature.bills.find(
                (b) =>
                  b.policyId === node.id &&
                  (b.stage === 'preReview' || b.stage === 'parliament' || b.stage === 'court'),
              );
              const canEO = game.setup.regime === 'presidential' || game.setup.regime === 'semiPresidential';

              if (pendingBill) {
                return (
                  <Badge variant="warning" className="w-full justify-center py-1 text-[11px]">
                    {pendingBill.stage === 'court'
                      ? 'Chờ xử lý phán quyết VI HIẾN'
                      : pendingBill.stage === 'preReview'
                        ? 'Đang tiền kiểm tại Hội đồng Bảo hiến'
                        : 'Đang chờ bỏ phiếu tại Quốc hội'}
                  </Badge>
                );
              }

              return (
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    className="flex-1 h-7 text-xs gap-1.5"
                    disabled={!eligibility.ok}
                    title={`Trình dự luật (-${node.pcCost} PC, -${formatBillion(node.budgetCost)}, hoàn tất sau ${node.baseLag} Quý)${actionSummary ? ` • ${actionSummary}` : ''}`}
                    onMouseEnter={() => eligibility.ok && setHoveredOptionEffects(previewEffects)}
                    onMouseLeave={() => setHoveredOptionEffects(null)}
                    onClick={() => {
                      setHoveredOptionEffects(null);
                      const res = enactPolicy(node.id, false);
                      if (!res.ok) {
                        toast.error(res.error ?? 'Không thể trình dự luật.');
                        return;
                      }
                      if (soundEnabled) playStampSound();
                      triggerStamp('TRÌNH DỰ LUẬT', 'blue');
                      toast.success(
                        `Đã trình "${node.name}" (-${node.pcCost} PC, -${formatBillion(node.budgetCost)}, độ trễ ${node.baseLag} Quý).`,
                      );
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    Trình dự luật
                  </Button>
                  {canEO && game.setup.electoralSystem !== 'none' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-7 text-[11px] px-2 shrink-0"
                      disabled={!eligibility.ok}
                      title={`Ra Sắc lệnh hành pháp bỏ qua Quốc hội (-${node.pcCost + 6} PC, Pháp quyền -4, -${formatBillion(node.budgetCost)})`}
                      onMouseEnter={() =>
                        eligibility.ok &&
                        setHoveredOptionEffects([
                          ...previewEffects,
                          { kind: 'stat', path: 'core.ruleOfLaw', delta: -4 },
                        ])
                      }
                      onMouseLeave={() => setHoveredOptionEffects(null)}
                      onClick={() => {
                        setHoveredOptionEffects(null);
                        const res = enactPolicy(node.id, true);
                        if (!res.ok) {
                          toast.error(res.error ?? 'Không thể ra sắc lệnh.');
                          return;
                        }
                        if (soundEnabled) playStampSound();
                        triggerStamp('SẮC LỆNH', 'red');
                        toast.info(
                          `Đã ban hành Sắc lệnh "${node.name}" (-${node.pcCost + 6} PC, Pháp quyền -4, -${formatBillion(node.budgetCost)}).`,
                        );
                      }}
                    >
                      Sắc lệnh
                    </Button>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-serif">Cây Chính sách Quốc gia (30 Ô)</CardTitle>
        <p className="text-xs text-muted-foreground">
          <CodexText text='Mỗi Bộ gồm 2 nhánh tư tưởng đối lập × 3 cấp. Chọn một nhánh sẽ "[[khoa_cheo_chinh_sach|khóa chéo]]" nhánh còn lại và chính sách xung khắc.' />
        </p>
      </CardHeader>

      <CardContent>
        <Tabs
          value={activeMinistry}
          onValueChange={(v) => setActiveMinistry(v as MinistryId)}
        >
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto">
            {MINISTRIES.map((m) => (
              <TabsTrigger key={m.id} value={m.id} className="text-xs py-1.5">
                {m.shortName}
              </TabsTrigger>
            ))}
          </TabsList>

          {MINISTRIES.map((m) => {
            const branch1 = POLICIES.filter((p) => p.ministry === m.id && p.branch === 1).sort(
              (a, b) => a.tier - b.tier,
            );
            const branch2 = POLICIES.filter((p) => p.ministry === m.id && p.branch === 2).sort(
              (a, b) => a.tier - b.tier,
            );

            return (
              <TabsContent key={m.id} value={m.id} className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                  <div className="rounded bg-primary/10 px-2.5 py-1.5 text-xs font-bold text-primary">
                    Nhánh 1: {m.branch1Name}
                  </div>
                  <div className="hidden md:block rounded bg-amber-500/10 px-2.5 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                    Nhánh 2: {m.branch2Name}
                  </div>
                  {branch1.map((b1Node, idx) => {
                    const b2Node = branch2[idx];
                    return (
                      <div key={`${b1Node.id}-pair`} className="contents">
                        {renderPolicyCard(b1Node)}
                        {b2Node ? renderPolicyCard(b2Node) : null}
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </CardContent>
    </Card>
  );
}
