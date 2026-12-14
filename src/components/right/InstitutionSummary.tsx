import {
  ASYMMETRIC_SCENARIO_MAP,
  CONSTITUTIONAL_REVIEW_MAP,
  ELECTORAL_SYSTEM_MAP,
  LEGAL_SYSTEM_MAP,
  REGIME_MAP,
  STATE_STRUCTURE_MAP,
  VICTORY_GOALS,
} from '@/data';
import { DYNASTY_BUFF_META } from '@/engine/legacy/dynasty';
import { useGameStore } from '@/store/useGameStore';
import { selectDerivedModifiers } from '@/store/selectors';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ModifierList } from '@/components/setup/ModifierList';
import { ParliamentChart } from './ParliamentChart';
import { CourtPanel } from './CourtPanel';
import { FactionsPanel } from './FactionsPanel';
import { NewsTicker } from './NewsTicker';
import { WorldOrderBadge } from './WorldOrderBadge';

export function InstitutionSummary() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;

  const derived = selectDerivedModifiers(game);
  const goalMeta = VICTORY_GOALS.find((g) => g.id === game.setup.victoryGoal);
  const asymMeta = game.asymmetricScenario
    ? ASYMMETRIC_SCENARIO_MAP[game.asymmetricScenario]
    : null;

  return (
    <div className="space-y-4">
      <WorldOrderBadge />
      <ParliamentChart />
      <CourtPanel />
      <FactionsPanel />
      <NewsTicker />

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-serif">Khung Hiến pháp Hiện hành</CardTitle>
            <Badge variant="outline" className="text-[10px]">
              {game.setup.gameMode === 'newborn' ? 'Mới nổi' : 'Tiêu chuẩn'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          <div className="grid grid-cols-1 gap-1.5">
            <div className="flex justify-between gap-2 rounded border bg-muted/35 px-2.5 py-1.5">
              <span className="text-muted-foreground">Cấu trúc</span>
              <span className="font-semibold text-right">
                {STATE_STRUCTURE_MAP[game.setup.stateStructure].shortName}
              </span>
            </div>
            <div className="flex justify-between gap-2 rounded border bg-muted/35 px-2.5 py-1.5">
              <span className="text-muted-foreground">Chính thể</span>
              <span className="font-semibold text-right">
                {REGIME_MAP[game.setup.regime].shortName}
              </span>
            </div>
            <div className="flex justify-between gap-2 rounded border bg-muted/35 px-2.5 py-1.5">
              <span className="text-muted-foreground">Bầu cử</span>
              <span className="font-semibold text-right">
                {ELECTORAL_SYSTEM_MAP[game.setup.electoralSystem].shortName}
              </span>
            </div>
            <div className="flex justify-between gap-2 rounded border bg-muted/35 px-2.5 py-1.5">
              <span className="text-muted-foreground">Bảo hiến</span>
              <span className="font-semibold text-right">
                {CONSTITUTIONAL_REVIEW_MAP[game.setup.constitutionalReview].shortName}
              </span>
            </div>
            <div className="flex justify-between gap-2 rounded border bg-muted/35 px-2.5 py-1.5">
              <span className="text-muted-foreground">Pháp luật</span>
              <span className="font-semibold text-right">
                {LEGAL_SYSTEM_MAP[game.setup.legalSystem].shortName}
              </span>
            </div>
          </div>

          {goalMeta && (
            <div className="rounded border border-primary/25 bg-primary/5 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-primary font-bold">
                Mục tiêu: {goalMeta.name}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {goalMeta.requirementText}
              </div>
            </div>
          )}

          {asymMeta && (
            <div className="rounded border border-amber-600/35 bg-amber-500/10 p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-amber-700 dark:text-amber-300 font-bold">
                Kịch bản Bất đối xứng: {asymMeta.name}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {asymMeta.victoryConditionLabel}
              </div>
            </div>
          )}

          {game.dynasty && game.dynasty.generation > 1 && (
            <div className="rounded border border-primary/25 bg-muted/40 p-2.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-primary">
                Thế hệ Lãnh đạo #{game.dynasty.generation} (+{game.dynasty.totalYearsElapsed} năm)
              </div>
              {game.dynasty.inheritedBuffs.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {game.dynasty.inheritedBuffs.map((buffId) => {
                    const meta = DYNASTY_BUFF_META[buffId];
                    if (!meta) return null;
                    return (
                      <Badge
                        key={buffId}
                        variant={meta.kind === 'buff' ? 'success' : 'outline'}
                        className="text-[10px]"
                      >
                        {meta.name}
                      </Badge>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <ModifierList derived={derived} compact />
        </CardContent>
      </Card>
    </div>
  );
}
