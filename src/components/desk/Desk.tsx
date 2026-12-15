import {
  AlertCircle,
  ArrowRightCircle,
  BarChart3,
  CheckCircle2,
  Circle,
  Coins,
  EyeOff,
  Flag,
  GitBranch,
  Globe2,
  ListChecks,
  Scale,
  Shield,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { EVENT_MAP, POLICY_MAP } from '@/data';
import { INFRA_PROJECT_MAP } from '@/data/infrastructure';
import { getQuarterLabel } from '@/engine/core/calendar';
import { useGameStore } from '@/store/useGameStore';
import { useUiStore, type DeskTab, type TurnSummaryHighlight } from '@/store/useUiStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { useStampSound } from '@/hooks/useStampSound';
import { playCrisisAlert, playPageFlip } from '@/lib/sound';
import { formatBillion } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnnualReport } from './AnnualReport';
import { QuarterlyBriefingDialog } from './QuarterlyBriefingDialog';
import { BillCard } from './BillCard';
import { BriefingReport } from './BriefingReport';
import { BudgetPanel } from './BudgetPanel';
import { CabinetPanel } from './CabinetPanel';
import { ConflictMemo } from './ConflictMemo';
import { CrisisCard } from './CrisisCard';
import { DiplomacyPanel } from './DiplomacyPanel';
import { EventCard } from './EventCard';
import { MacroHub } from './MacroHub';
import { MediaSpinPanel } from './MediaSpinPanel';
import { NewbornPanel } from './NewbornPanel';
import { PolicyTree } from './PolicyTree';
import { RegimeTransitionPanel } from './RegimeTransitionPanel';
import { SecurityPanel } from './SecurityPanel';
import { TaxPanel } from './TaxPanel';

export function Desk() {
  const game = useGameStore((s) => s.game);
  const endTurn = useGameStore((s) => s.endTurn);
  const deskTab = useUiStore((s) => s.deskTab);
  const setDeskTab = useUiStore((s) => s.setDeskTab);
  const setLastTurnSummary = useUiStore((s) => s.setLastTurnSummary);
  const openAnnualReport = useUiStore((s) => s.openAnnualReport);
  const autoQuarterlyBriefing = useUiStore((s) => s.autoQuarterlyBriefing);
  const openQuarterlyBriefing = useUiStore((s) => s.openQuarterlyBriefing);
  const onboardingChecklistHidden = useUiStore((s) => s.onboardingChecklistHidden);
  const hideOnboardingChecklist = useUiStore((s) => s.hideOnboardingChecklist);
  const visitedEconomyOrPolicy = useUiStore((s) => s.visitedEconomyOrPolicy);
  const sfxEnabled = useUiStore((s) => s.sfxEnabled);
  const sfxVolume = useUiStore((s) => s.sfxVolume);
  const { stamp } = useStampSound();
  const { coreDeltas, macroDeltas, pendingChanges } = usePreviewImpact();

  if (!game) return null;

  const isNewborn = game.newborn !== null;
  const effectiveTab: DeskTab = !isNewborn && deskTab === 'newborn' ? 'urgent' : deskTab;
  const pendingMemosCount = game.events.hand.length;
  const activePoliciesCount = Object.values(game.policies.enacted).filter((p) => p.active).length;
  const pendingBillsCount = game.legislature.bills.filter(
    (b) => b.stage === 'preReview' || b.stage === 'parliament' || b.stage === 'court',
  ).length;
  const showOnboardingChecklist = game.calendar.turn <= 2 && !onboardingChecklistHidden;
  const step1Done = pendingMemosCount === 0;
  const step2Done =
    visitedEconomyOrPolicy ||
    pendingChanges.length > 0 ||
    Object.keys(game.policies.enacted).length > 0;

  const handleEndTurn = () => {
    const prev = game;
    const prevActiveIds = new Set(
      Object.entries(prev.policies.enacted)
        .filter(([, p]) => p.active)
        .map(([id]) => id),
    );

    const { completedYear } = endTurn();
    const next = useGameStore.getState().game;
    stamp('KẾT THÚC QUÝ', 'blue', 700);
    if (sfxEnabled) {
      playPageFlip(sfxVolume);
      if (
        next &&
        (next.events.activeCrises.length > prev.events.activeCrises.length ||
          (next.security.war !== null && prev.security.war === null))
      ) {
        playCrisisAlert(sfxVolume);
      }
    }

    if (next) {
      const activatedPolicies = Object.entries(next.policies.enacted)
        .filter(([id, p]) => p.active && !prevActiveIds.has(id))
        .map(([id]) => POLICY_MAP[id]?.name ?? id);

      const candidates: Array<{ score: number; item: TurnSummaryHighlight }> = [];
      const pushDelta = (
        label: string,
        delta: number,
        formatFn: (d: number) => string,
        minAbs = 0.2,
        invertGood = false,
      ) => {
        if (Math.abs(delta) < minAbs) return;
        candidates.push({
          score: Math.abs(delta),
          item: {
            label,
            deltaText: `${delta > 0 ? '+' : ''}${formatFn(delta)}`,
            positive: invertGood ? delta < 0 : delta > 0,
          },
        });
      };

      pushDelta(
        'Ngân khố',
        next.resources.treasury - prev.resources.treasury,
        (d) => formatBillion(d),
        0.5,
      );
      pushDelta('Lòng dân', next.core.population - prev.core.population, (d) => d.toFixed(1));
      pushDelta('Pháp quyền', next.core.ruleOfLaw - prev.core.ruleOfLaw, (d) => d.toFixed(1));
      pushDelta('Quốc tế', next.core.diplomacy - prev.core.diplomacy, (d) => d.toFixed(1));
      pushDelta('Ổn định', next.macro.stability - prev.macro.stability, (d) => d.toFixed(1));
      pushDelta(
        'Tăng trưởng',
        next.macro.gdpGrowth - prev.macro.gdpGrowth,
        (d) => `${d.toFixed(1)}%`,
        0.1,
      );

      const highlights = candidates
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map((c) => c.item);

      setLastTurnSummary({
        turn: next.calendar.turn,
        activatedPolicies,
        highlights,
      });

      const prevInfraStages = new Map(
        (prev.economy.infraProjects ?? []).map((p) => [p.id, p.stage]),
      );
      const completedInfra = (next.economy.infraProjects ?? [])
        .filter((p) => {
          const prevStage = prevInfraStages.get(p.id);
          return (
            (prevStage === 'building' && p.stage !== 'building') ||
            (prevStage === 'operating' && p.stage === 'transferred')
          );
        })
        .map((p) => INFRA_PROJECT_MAP[p.id]?.name ?? p.id);

      const prevEventIds = new Set(prev.events.hand.map((e) => `${e.eventId}:${e.drawnTurn}`));
      const drawnEvents = next.events.hand
        .filter((e) => e.drawnTurn === next.calendar.turn && !prevEventIds.has(`${e.eventId}:${e.drawnTurn}`))
        .map((e) => EVENT_MAP[e.eventId]?.title ?? e.eventId);

      const fmtDelta = (d: number, digits = 1) => `${d > 0 ? '+' : ''}${d.toFixed(digits)}`;
      const treasuryDelta = next.resources.treasury - prev.resources.treasury;
      const briefingDeltas = [
        {
          key: 'population',
          label: 'Lòng dân',
          valueText: next.core.population.toFixed(1),
          delta: next.core.population - prev.core.population,
          deltaText: fmtDelta(next.core.population - prev.core.population),
        },
        {
          key: 'ruleOfLaw',
          label: 'Pháp quyền',
          valueText: next.core.ruleOfLaw.toFixed(1),
          delta: next.core.ruleOfLaw - prev.core.ruleOfLaw,
          deltaText: fmtDelta(next.core.ruleOfLaw - prev.core.ruleOfLaw),
        },
        {
          key: 'territory',
          label: 'Lãnh thổ',
          valueText: next.core.territory.toFixed(1),
          delta: next.core.territory - prev.core.territory,
          deltaText: fmtDelta(next.core.territory - prev.core.territory),
        },
        {
          key: 'diplomacy',
          label: 'Quốc tế',
          valueText: next.core.diplomacy.toFixed(1),
          delta: next.core.diplomacy - prev.core.diplomacy,
          deltaText: fmtDelta(next.core.diplomacy - prev.core.diplomacy),
        },
        {
          key: 'stability',
          label: 'Ổn định',
          valueText: next.macro.stability.toFixed(1),
          delta: next.macro.stability - prev.macro.stability,
          deltaText: fmtDelta(next.macro.stability - prev.macro.stability),
        },
        {
          key: 'treasury',
          label: 'Ngân sách',
          valueText: formatBillion(next.resources.treasury),
          delta: treasuryDelta,
          deltaText: `${treasuryDelta > 0 ? '+' : ''}${formatBillion(treasuryDelta)}`,
        },
      ];

      if (completedYear !== null) {
        openAnnualReport(completedYear);
      } else {
        if (next.calendar.turn >= 2 && !next.outcome && autoQuarterlyBriefing) {
          openQuarterlyBriefing({
            turn: next.calendar.turn,
            quarterLabel: getQuarterLabel(next.calendar),
            deltas: briefingDeltas,
            activatedPolicies,
            completedInfra,
            drawnEvents,
          });
        }
        const parts: string[] = [];
        if (activatedPolicies.length > 0) {
          parts.push(`Hiệu lực: ${activatedPolicies.join(', ')}`);
        }
        if (highlights.length > 0) {
          parts.push(highlights.slice(0, 3).map((h) => `${h.label} ${h.deltaText}`).join(' • '));
        }
        toast.info(parts.length > 0 ? `Quyết toán Quý: ${parts.join(' | ')}` : 'Đã hoàn tất quyết toán Quý.');
      }
    } else if (completedYear !== null) {
      openAnnualReport(completedYear);
    }
  };

  return (
    <div className="flex flex-col lg:min-h-full justify-between gap-3">
      <Tabs
        value={effectiveTab}
        onValueChange={(v) => {
          if (sfxEnabled) playPageFlip(sfxVolume);
          setDeskTab(v as DeskTab);
        }}
        className="pb-28 lg:pb-3"
      >
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger value="urgent" className="gap-1.5 py-1.5 px-2 text-xs">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Hồ sơ</span>
            {pendingMemosCount > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingMemosCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="economy" className="gap-1.5 py-1.5 px-2 text-xs">
            <Coins className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Kinh tế</span>
            {pendingChanges.length > 0 && (
              <Badge variant="warning" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingChanges.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="macroHub" className="gap-1.5 py-1.5 px-2 text-xs">
            <BarChart3 className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Vĩ mô</span>
            {game.macro.stagflation ? (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                !
              </Badge>
            ) : game.industrial?.siliconShieldActive ? (
              <Badge variant="success" className="ml-0.5 h-4 px-1 text-[10px]">
                Si
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="cabinet" className="gap-1.5 py-1.5 px-2 text-xs">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Nội các</span>
            {game.cabinet &&
              Object.values(game.cabinet.ministers).some((m) => m.loyalty < 30) && (
                <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                  !
                </Badge>
              )}
          </TabsTrigger>
          <TabsTrigger value="policies" className="gap-1.5 py-1.5 px-2 text-xs">
            <GitBranch className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Chính sách</span>
            <Badge variant="outline" className="ml-0.5 h-4 px-1 text-[10px]">
              {activePoliciesCount}/30
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="legislature" className="gap-1.5 py-1.5 px-2 text-xs">
            <Scale className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Tam quyền</span>
            {pendingBillsCount > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {pendingBillsCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5 py-1.5 px-2 text-xs">
            <Shield className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">An ninh</span>
            {game.security.war && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                !
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="diplomacy" className="gap-1.5 py-1.5 px-2 text-xs">
            <Globe2 className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">Đối ngoại</span>
            {game.diplomacy.sanctions.length > 0 && (
              <Badge variant="destructive" className="ml-0.5 h-4 px-1 text-[10px]">
                {game.diplomacy.sanctions.length}
              </Badge>
            )}
          </TabsTrigger>
          {isNewborn && (
            <TabsTrigger value="newborn" className="gap-1.5 py-1.5 px-2 text-xs">
              <Flag className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">Độc lập</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="urgent" className="space-y-4">
          {showOnboardingChecklist && (
            <div className="rounded-lg border-2 border-primary/40 bg-primary/5 p-3.5 shadow-sm space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-primary shrink-0" />
                  <span className="font-serif text-sm font-bold text-foreground">
                    Việc cần làm Quý này
                  </span>
                  <Badge variant="outline" className="h-5 px-1.5 text-[10px] font-semibold">
                    Quý {game.calendar.turn}
                  </Badge>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={hideOnboardingChecklist}
                  className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground gap-1"
                >
                  <EyeOff className="h-3 w-3" />
                  Ẩn hướng dẫn
                </Button>
              </div>

              <ol className="space-y-2 text-xs">
                <li className="flex items-start gap-2">
                  {step1Done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div className={cn('leading-snug', step1Done && 'text-muted-foreground line-through')}>
                    <span className="font-medium text-foreground">
                      Xử lý các Hồ sơ sự kiện đang chờ
                    </span>{' '}
                    <span className="text-muted-foreground no-underline">
                      {pendingMemosCount > 0 ? `(còn ${pendingMemosCount} hồ sơ)` : '(đã xong ✓)'}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-2">
                  {step2Done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 leading-snug">
                    <span className={cn('font-medium', step2Done && 'text-muted-foreground line-through')}>
                      Xem Thuế &amp; Ngân sách hoặc Chính sách (tùy chọn)
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-5 px-1.5 text-[10px]"
                      onClick={() => setDeskTab('economy')}
                    >
                      Kinh tế
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-5 px-1.5 text-[10px]"
                      onClick={() => setDeskTab('policies')}
                    >
                      Chính sách
                    </Button>
                  </div>
                </li>

                <li className="flex items-start gap-2">
                  <Circle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <div className="flex flex-wrap items-center gap-1.5 leading-snug">
                    <span className="font-medium text-foreground">
                      Bấm nút &quot;Kết thúc Quý&quot; ở thanh dưới cùng để qua lượt
                    </span>
                    {step1Done && (
                      <Badge variant="success" className="h-4 px-1.5 text-[10px]">
                        Sẵn sàng!
                      </Badge>
                    )}
                  </div>
                </li>
              </ol>
            </div>
          )}
          <CrisisCard />
          <EventCard />
          <ConflictMemo />
          <BriefingReport />
        </TabsContent>

        <TabsContent value="economy" className="space-y-4">
          <TaxPanel />
          <BudgetPanel />
        </TabsContent>

        <TabsContent value="macroHub" className="space-y-4">
          <MacroHub />
        </TabsContent>

        <TabsContent value="cabinet" className="space-y-4">
          <CabinetPanel />
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <PolicyTree />
        </TabsContent>

        <TabsContent value="legislature" className="space-y-4">
          <RegimeTransitionPanel />
          <BillCard />
          <MediaSpinPanel />
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <SecurityPanel />
        </TabsContent>

        <TabsContent value="diplomacy" className="space-y-4">
          <DiplomacyPanel />
        </TabsContent>

        {isNewborn && (
          <TabsContent value="newborn" className="space-y-4">
            <NewbornPanel />
          </TabsContent>
        )}
      </Tabs>

      {/* Thanh tổng hợp gọn nhẹ & Nút Kết thúc Quý */}
      <div className="sticky bottom-0 lg:static z-20 -mx-1 rounded-lg border bg-card/95 backdrop-blur px-3 py-2 shadow-md space-y-1.5">
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] min-w-0">
            <span className="font-semibold text-foreground shrink-0">Dự báo:</span>
            <span className="text-muted-foreground whitespace-nowrap" title="Dự báo Ngân sách">
              Quỹ <strong className="text-foreground">{macroDeltas.treasury >= 0 ? '+' : ''}{formatBillion(macroDeltas.treasury)}</strong>
            </span>
            <span className="text-muted-foreground whitespace-nowrap" title="Dự báo Lòng dân">
              Dân <strong className="text-foreground">{coreDeltas.population >= 0 ? '+' : ''}{coreDeltas.population}</strong>
            </span>
            <span className="text-muted-foreground whitespace-nowrap" title="Dự báo Pháp quyền">
              Luật <strong className="text-foreground">{coreDeltas.ruleOfLaw >= 0 ? '+' : ''}{coreDeltas.ruleOfLaw}</strong>
            </span>
            <span className="text-muted-foreground whitespace-nowrap" title="Dự báo Lãnh thổ">
              Đất <strong className="text-foreground">{coreDeltas.territory >= 0 ? '+' : ''}{coreDeltas.territory}</strong>
            </span>
            <span className="text-muted-foreground whitespace-nowrap" title="Dự báo Vị thế Quốc tế">
              Quốc tế <strong className="text-foreground">{coreDeltas.diplomacy >= 0 ? '+' : ''}{coreDeltas.diplomacy}</strong>
            </span>
          </div>
          <Button onClick={handleEndTurn} size="sm" className="gap-1.5 font-serif shrink-0 h-8 px-3">
            Kết thúc Quý
            <ArrowRightCircle className="h-3.5 w-3.5" />
          </Button>
        </div>

        {pendingChanges.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-1 border-t text-[10px]">
            <span className="text-muted-foreground font-medium">Chờ:</span>
            {pendingChanges.map((item) => (
              <Badge key={item.label} variant="secondary" className="h-4 px-1.5 text-[10px]">
                {item.label}: {item.from}→{item.to}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <AnnualReport />
      <QuarterlyBriefingDialog />
    </div>
  );
}
