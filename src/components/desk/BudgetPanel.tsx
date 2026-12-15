import { useState } from 'react';
import { Building2, CheckCircle2, HardHat, Landmark, TrendingDown, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import {
  INFRA_PROJECTS,
  INFRA_PROJECT_MAP,
  MINISTRIES,
  PPP_MODELS,
  PPP_MODEL_MAP,
} from '@/data';
import type { InfraProjectId, InfraStage, PppModelId } from '@/types';
import { useGameStore } from '@/store/useGameStore';
import { usePreviewImpact } from '@/hooks/usePreviewImpact';
import { getFundingTier } from '@/engine/economy/budget';
import {
  canStartInfraProject,
  getInfraBudgetCost,
  getInfraBuildTurns,
} from '@/engine/economy/infrastructure';
import { formatBillion } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

const TIER_META = {
  cut: {
    label: 'Cắt giảm (<60%)',
    variant: 'destructive' as const,
  },
  maintain: {
    label: 'Duy trì (60–100%)',
    variant: 'secondary' as const,
  },
  invest: {
    label: 'Đầu tư mạnh (>100%)',
    variant: 'success' as const,
  },
};

function getInfraStageMeta(
  stage: InfraStage,
  operateTurnsLeft: number,
  buildTurnsLeft: number,
): { label: string; variant: 'secondary' | 'outline' | 'success' | 'destructive' } {
  switch (stage) {
    case 'building':
      return { label: `Đang xây dựng (còn ${buildTurnsLeft} Quý)`, variant: 'secondary' };
    case 'operating':
      return { label: `Đang thu phí BOT (còn ${operateTurnsLeft} Quý)`, variant: 'outline' };
    case 'transferred':
      return { label: 'Đã chuyển giao cho Nhà nước', variant: 'success' };
    case 'privateOwned':
      return { label: 'Tư nhân sở hữu (BOO)', variant: 'outline' };
  }
}

export function BudgetPanel() {
  const game = useGameStore((s) => s.game);
  const setMinistryBudget = useGameStore((s) => s.setMinistryBudget);
  const startInfrastructureProject = useGameStore((s) => s.startInfrastructureProject);
  const { budgetSummary } = usePreviewImpact();

  const activeProjects = game?.economy.infraProjects ?? [];
  const startedIds = new Set(activeProjects.map((p) => p.id));
  const availableProjects = INFRA_PROJECTS.filter((p) => !startedIds.has(p.id));

  const [selectedProjectId, setSelectedProjectId] = useState<InfraProjectId>(
    availableProjects[0]?.id ?? INFRA_PROJECTS[0].id,
  );
  const [selectedModel, setSelectedModel] = useState<PppModelId>('bot');

  if (!game || !budgetSummary) return null;

  const effectiveSelectedId = startedIds.has(selectedProjectId)
    ? availableProjects[0]?.id
    : selectedProjectId;
  const selectedProject = effectiveSelectedId
    ? INFRA_PROJECT_MAP[effectiveSelectedId]
    : null;
  const selectedModelDef = PPP_MODEL_MAP[selectedModel];
  const canStart = selectedProject
    ? canStartInfraProject(game, selectedProject.id, selectedModel)
    : { ok: false, reason: 'Tất cả công trình trọng điểm đã được triển khai.' };

  const { report, totalRevenue, totalSpending, payrollShare } = budgetSummary;
  const isSurplus = report.balance >= 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base font-serif flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-primary" />
              Phân bổ Ngân sách 5 Bộ ngành
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Điều chỉnh tỷ lệ cấp ngân sách theo nhu cầu cơ bản (0%–150%). Vượt 100% giúp mở khóa
              chính sách cấp cao.
            </p>
          </div>
          <Badge variant={isSurplus ? 'success' : 'destructive'} className="text-xs font-bold gap-1">
            {isSurplus ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {isSurplus ? 'Thặng dư' : 'Thâm hụt'}: {isSurplus ? '+' : ''}
            {formatBillion(report.balance)}/Quý
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-md border bg-muted/40 p-2.5 text-xs">
          <div>
            <div className="text-[11px] text-muted-foreground">Tổng thu Quý</div>
            <div className="font-bold text-emerald-600">{formatBillion(totalRevenue)}</div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Tổng chi Quý</div>
            <div className="font-bold text-rose-600">{formatBillion(totalSpending)}</div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Chi thường xuyên</div>
            <div className="font-bold">
              {payrollShare}% ({formatBillion(report.spending.payroll)})
            </div>
          </div>
          <div>
            <div className="text-[11px] text-muted-foreground">Thất thoát tham nhũng</div>
            <div className="font-bold text-amber-600">{formatBillion(report.corruptionLeak)}</div>
          </div>
        </div>

        <div className="space-y-3">
          {MINISTRIES.map((ministry) => {
            const pct = game.economy.budget[ministry.id] ?? 100;
            const tier = getFundingTier(pct);
            const tierInfo = TIER_META[tier];
            const cost = report.spending[ministry.id];

            return (
              <div key={ministry.id} className="rounded-md border bg-card/60 p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold">{ministry.name}</span>
                    <span className="text-[11px] text-muted-foreground ml-2">
                      ({formatBillion(cost)}/Quý)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={tierInfo.variant} className="text-[10px]">
                      {tierInfo.label}
                    </Badge>
                    <span className="text-xs font-bold tabular-nums w-10 text-right">{pct}%</span>
                  </div>
                </div>

                <Slider
                  value={[pct]}
                  min={0}
                  max={150}
                  step={5}
                  aria-label={ministry.name}
                  onValueChange={([v]) => setMinistryBudget(ministry.id, v)}
                  onValueCommit={([v]) => {
                    toast.info(
                      `Ngân sách ${ministry.shortName}: ${v}% (${formatBillion(cost)}/Quý — cán cân dự kiến ${isSurplus ? '+' : ''}${formatBillion(report.balance)}).`,
                    );
                  }}
                />

                <div
                  className={cn(
                    'text-[11px] leading-snug',
                    tier === 'cut'
                      ? 'text-rose-600 dark:text-rose-400'
                      : tier === 'invest'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-muted-foreground',
                  )}
                >
                  {tier === 'cut'
                    ? ministry.cutPenaltyNote
                    : tier === 'invest'
                      ? ministry.investBonusNote
                      : ministry.description}
                </div>
                <div className="text-[10px] leading-snug text-muted-foreground">
                  Kéo tăng (+): cấp thêm nguồn lực, hỗ trợ mục tiêu của bộ nhưng thu hẹp dư địa ngân sách • Kéo giảm (-): tiết kiệm ngân khố nhưng làm giảm năng lực bộ và có thể chịu phạt cắt giảm.
                </div>
              </div>
            );
          })}
        </div>

        {report.borrowed > 0 && (
          <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
            <strong>Cảnh báo Vay nợ tự động:</strong> Quỹ tiền mặt hiện tại không đủ bù thâm hụt,
            cuối Quý sẽ phải phát hành thêm <strong>{formatBillion(report.borrowed)}</strong> nợ
            công (lãi vay quý hiện tại: {formatBillion(report.spending.interest)}).
          </div>
        )}

        {/* Dự án Hạ tầng & Đối tác Công – Tư (BOT, BT & BOO) */}
        <div className="rounded-md border bg-muted/20 p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-serif font-semibold flex items-center gap-1.5">
                <Landmark className="h-4 w-4 text-primary" />
                Dự án Hạ tầng &amp; Đối tác Công – Tư
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Triển khai 5 công trình trọng điểm quốc gia theo hình thức Đầu tư Công 100%, BOT, BT hoặc BOO.
              </p>
            </div>
            <Badge variant="outline" className="text-[10px]">
              Đã triển khai: {activeProjects.length}/{INFRA_PROJECTS.length}
            </Badge>
          </div>

          {activeProjects.length > 0 && (
            <div className="space-y-2">
              {activeProjects.map((proj) => {
                const def = INFRA_PROJECT_MAP[proj.id];
                const modelDef = PPP_MODEL_MAP[proj.model];
                const stageMeta = getInfraStageMeta(proj.stage, proj.operateTurnsLeft, proj.buildTurnsLeft);
                const stepIndex =
                  proj.stage === 'building'
                    ? 1
                    : proj.stage === 'operating'
                      ? 2
                      : 3;

                return (
                  <div key={proj.id} className="rounded-md border bg-card/80 p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold">{def.name}</span>
                        <Badge variant="secondary" className="ml-2 text-[10px]">
                          {modelDef.shortName}
                        </Badge>
                      </div>
                      <Badge variant={stageMeta.variant} className="text-[10px]">
                        {stageMeta.label}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                      <div
                        className={cn(
                          'rounded px-2 py-1 border text-center',
                          stepIndex === 1
                            ? 'border-primary bg-primary/10 font-semibold text-primary'
                            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
                        )}
                      >
                        1. Đang xây dựng {proj.stage === 'building' ? `(${proj.buildTurnsLeft} Quý)` : '✓'}
                      </div>
                      <div
                        className={cn(
                          'rounded px-2 py-1 border text-center',
                          proj.stage === 'operating'
                            ? 'border-amber-500 bg-amber-500/15 font-semibold text-amber-800 dark:text-amber-300'
                            : stepIndex > 2
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'border-border/60 text-muted-foreground',
                        )}
                      >
                        {proj.model === 'bot'
                          ? `2. Thu phí BOT ${proj.stage === 'operating' ? `(còn ${proj.operateTurnsLeft} Quý)` : stepIndex > 2 ? '✓' : ''}`
                          : '2. Không thu phí BOT'}
                      </div>
                      <div
                        className={cn(
                          'rounded px-2 py-1 border text-center',
                          proj.stage === 'transferred'
                            ? 'border-emerald-500 bg-emerald-500/15 font-semibold text-emerald-700 dark:text-emerald-300'
                            : proj.stage === 'privateOwned'
                              ? 'border-amber-500/50 bg-amber-500/10 font-semibold text-amber-800 dark:text-amber-300'
                              : 'border-border/60 text-muted-foreground',
                        )}
                      >
                        {proj.stage === 'privateOwned'
                          ? '3. Tư nhân sở hữu (BOO)'
                          : '3. Đã chuyển giao cho Nhà nước'}
                      </div>
                    </div>

                    <div className="text-[11px] text-muted-foreground">
                      Hiệu lực dài hạn: {def.longTermSummary}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {selectedProject ? (
            <div className="rounded-md border bg-card p-3 space-y-3">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <HardHat className="h-3.5 w-3.5 text-primary" />
                  Chọn công trình trọng điểm chưa xây
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {availableProjects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setSelectedProjectId(proj.id)}
                      className={cn(
                        'rounded-md border px-2.5 py-2 text-left transition-colors',
                        selectedProject.id === proj.id
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:bg-muted/50',
                      )}
                    >
                      <div className="text-xs font-semibold">{proj.name}</div>
                      <div className="text-[10px] text-muted-foreground">{proj.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold">Chọn phương thức đầu tư (PPP)</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {PPP_MODELS.map((model) => (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => setSelectedModel(model.id)}
                      className={cn(
                        'rounded-md border px-2 py-1.5 text-left transition-colors',
                        selectedModel === model.id
                          ? 'border-primary bg-primary/10 font-semibold'
                          : 'border-border hover:bg-muted/50',
                      )}
                    >
                      <div className="text-xs">{model.shortName}</div>
                      <div className="text-[10px] text-muted-foreground">
                        Ngân sách: {formatBillion(getInfraBudgetCost(selectedProject.id, model.id))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-md border bg-muted/30 p-2.5 space-y-1.5 text-[11px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-xs">{selectedModelDef.name}</span>
                  <span className="text-muted-foreground">
                    Tiến độ: {getInfraBuildTurns(game, selectedProject.id, selectedModel)} Quý • Vốn CT: {selectedProject.pcCost}
                  </span>
                </div>
                <p>
                  <strong>Chi phí ngân sách:</strong>{' '}
                  {formatBillion(getInfraBudgetCost(selectedProject.id, selectedModel))} (Vốn gốc công: {formatBillion(selectedProject.baseCost)})
                </p>
                <p className="text-emerald-700 dark:text-emerald-400">
                  <strong>Lợi ích dài hạn:</strong> {selectedProject.longTermSummary} {selectedModelDef.pros}
                </p>
                <p className="text-amber-700 dark:text-amber-400">
                  <strong>Đánh đổi &amp; Rủi ro:</strong> {selectedModelDef.cons}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {!canStart.ok ? canStart.reason : selectedProject.description}
                </span>
                <Button
                  size="sm"
                  disabled={!canStart.ok}
                  onClick={() => {
                    const res = startInfrastructureProject(selectedProject.id, selectedModel);
                    if (res.ok) {
                      toast.success(
                        `Đã khởi công ${selectedProject.name} theo hình thức ${selectedModelDef.shortName}.`,
                      );
                    } else {
                      toast.error(res.error ?? 'Không thể khởi công dự án.');
                    }
                  }}
                >
                  Khởi công Dự án
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Toàn bộ 5 công trình hạ tầng trọng điểm quốc gia đã được khởi công hoặc hoàn thành.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
