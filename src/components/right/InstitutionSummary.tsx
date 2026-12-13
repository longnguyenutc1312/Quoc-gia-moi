import {
  CONSTITUTIONAL_REVIEW_MAP,
  ELECTORAL_SYSTEM_MAP,
  FACTIONS,
  LEGAL_SYSTEM_MAP,
  REGIME_MAP,
  STATE_STRUCTURE_MAP,
  VICTORY_GOALS,
} from '@/data';
import { useGameStore } from '@/store/useGameStore';
import { selectDerivedModifiers } from '@/store/selectors';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ModifierList } from '@/components/setup/ModifierList';

export function InstitutionSummary() {
  const game = useGameStore((s) => s.game);
  if (!game) return null;

  const derived = selectDerivedModifiers(game);
  const goalMeta = VICTORY_GOALS.find((g) => g.id === game.setup.victoryGoal);

  return (
    <div className="space-y-4">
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

          <ModifierList derived={derived} compact />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-serif">6 Nhóm Lợi ích</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {FACTIONS.map((meta) => {
            const st = game.factions[meta.id];
            const danger = st.approval < 25 && st.power > 60;
            return (
              <div key={meta.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-1">
                  <span className="font-medium truncate">{meta.name}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {danger && (
                      <Badge variant="destructive" className="text-[9px] px-1 py-0">
                        Bất mãn
                      </Badge>
                    )}
                    <span className="text-[11px] text-muted-foreground">
                      {Math.round(st.approval)}% • Lực {Math.round(st.power)}
                    </span>
                  </div>
                </div>
                <Progress
                  value={st.approval}
                  className="h-1.5"
                  indicatorClassName={
                    st.approval >= 60
                      ? 'bg-emerald-600'
                      : st.approval >= 35
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                  }
                />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
